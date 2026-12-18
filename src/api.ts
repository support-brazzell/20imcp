const API_BASE_URL = "https://api.20i.com";

const RATE_LIMIT_HEADERS = [
  "ratelimit-limit",
  "ratelimit-remaining",
  "ratelimit-reset",
  "x-ratelimit-limit",
  "x-ratelimit-remaining",
  "x-ratelimit-reset",
  "x-rate-limit-limit",
  "x-rate-limit-remaining",
  "x-rate-limit-reset",
] as const;

export interface RateLimitDetails {
  status: 429;
  headers: Record<string, string>;
  retryAfterSeconds: number | null;
}

function nonNegativeInteger(value: string): number | null {
  if (!/^\d{1,16}$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function httpDate(value: string, now: number): number | null {
  // HTTP recipients accept IMF-fixdate and the two obsolete HTTP-date forms.
  const imf = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;
  const obsolete = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (\d{2})-(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)-(\d{2}) (\d{2}:\d{2}:\d{2}) GMT$/;
  const asctime = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) ( \d|\d{2}) \d{2}:\d{2}:\d{2} \d{4}$/;
  if (imf.test(value)) {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) && new Date(parsed).toUTCString() === value ? parsed : null;
  }
  const match = obsolete.exec(value);
  if (match) {
    const currentYear = new Date(now).getUTCFullYear();
    let year = Math.floor(currentYear / 100) * 100 + Number(match[4]);
    const dateForYear = (candidate: number) => Date.parse(`${match[2]} ${match[3]} ${candidate} ${match[5]} GMT`);
    const cutoff = new Date(now);
    cutoff.setUTCFullYear(currentYear + 50);
    if (dateForYear(year) > cutoff.getTime()) year -= 100;
    const parsed = dateForYear(year);
    if (!Number.isFinite(parsed)) return null;
    const date = new Date(parsed);
    const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const canonical = `${weekdays[date.getUTCDay()]}, ${date.toUTCString().slice(5, 7)}-${date.toUTCString().slice(8, 11)}-${String(date.getUTCFullYear()).slice(-2)} ${date.toUTCString().slice(17, 25)} GMT`;
    return canonical === value ? parsed : null;
  }
  if (asctime.test(value)) {
    const parsed = Date.parse(`${value} GMT`);
    if (!Number.isFinite(parsed)) return null;
    const date = new Date(parsed);
    const utc = date.toUTCString();
    const canonical = `${utc.slice(0, 3)} ${utc.slice(8, 11)} ${String(date.getUTCDate()).padStart(2, " ")} ${utc.slice(17, 25)} ${utc.slice(12, 16)}`;
    return canonical === value ? parsed : null;
  }
  return null;
}

export function getRateLimitDetails(headers: Headers, now = Date.now()): RateLimitDetails {
  const safeHeaders: Record<string, string> = {};
  let retryAfterSeconds: number | null = null;
  const retryAfter = headers.get("retry-after")?.trim();
  if (retryAfter) {
    const seconds = nonNegativeInteger(retryAfter);
    const timestamp = seconds === null ? httpDate(retryAfter, now) : null;
    if (seconds !== null || timestamp !== null) {
      safeHeaders["retry-after"] = retryAfter;
      const responseDate = headers.get("date")?.trim();
      const referenceTime = responseDate ? httpDate(responseDate, now) ?? now : now;
      retryAfterSeconds = seconds ?? Math.max(0, Math.ceil((timestamp! - referenceTime) / 1000));
    }
  }
  for (const name of RATE_LIMIT_HEADERS) {
    const value = headers.get(name)?.trim();
    if (value && nonNegativeInteger(value) !== null) safeHeaders[name] = value;
  }
  return { status: 429, headers: safeHeaders, retryAfterSeconds };
}

export class RateLimitError extends Error {
  readonly details: RateLimitDetails;

  constructor(headers: Headers) {
    const details = getRateLimitDetails(headers);
    const guidance = details.retryAfterSeconds === null
      ? "No valid Retry-After header was supplied; use a conservative backoff and consult any reset headers."
      : `Retry-After indicates a wait of at least ${details.retryAfterSeconds} second(s).`;
    super(`20i API request failed with HTTP 429. ${guidance} No automatic retry was performed. Rate-limit details: ${JSON.stringify(details)}`);
    this.name = "RateLimitError";
    this.details = details;
  }
}

export class APIClient {
  constructor(private readonly apiKey: string) {}

  async get(path: string): Promise<unknown> {
    return this.request(path);
  }

  async searchDomains(search: string): Promise<unknown> {
    return this.request(`/domain-search/${search}`, {}, true);
  }

  async checkStackCPUserExists(email: string): Promise<unknown> {
    return this.post("/reseller/*/explicitStackUserCheck", { email });
  }

  async getMaximumDomainRenewalPeriod(packageID: string, domainID: string, expiryDate: string): Promise<unknown> {
    return this.post(`/package/${packageID}/domain/${domainID}/renewalMultipleMaxHintFor`, { expiryDate });
  }

  async checkPackageHostname(packageID: string, domain: string): Promise<unknown> {
    return this.post(`/package/${packageID}/web/domainCheck`, { domain });
  }

  async getBulkSitemapJobs(): Promise<unknown> {
    return this.post("/hosting/handleBulkSitemapGeneration", {});
  }

  async getDiskUsageReport(packageID: string, reportId: string): Promise<unknown> {
    return this.post(`/package/${packageID}/web/diskUsage`, { reportId });
  }

  async getPackageTypeDefaultPages(packageTypeID: string): Promise<unknown> {
    return this.post("/reseller/*/packageTypeBrand", { packageid: packageTypeID });
  }

  async post(path: string, body: object): Promise<unknown> {
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      throw new Error("API request body must be a JSON object");
    }

    return this.request(path, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    });
  }

  private async request(path: string, options: RequestInit = {}, newlineDelimited = false): Promise<unknown> {
    if (!path.startsWith("/") || path.startsWith("//")) {
      throw new Error("API path must start with a single slash");
    }

    const url = new URL(path, API_BASE_URL);

    if (url.origin !== API_BASE_URL) {
      throw new Error("API path must point to the 20i API");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${Buffer.from(this.apiKey, "utf8").toString("base64")}`,
      },
      redirect: "error",
    });

    if (!response.ok) {
      if (response.status === 429) throw new RateLimitError(response.headers);
      throw new Error(`20i API request failed with HTTP ${response.status}`);
    }

    if (newlineDelimited) {
      const text = await response.text();
      return text.split(/\r?\n/).filter((line) => line.trim()).map((line) => JSON.parse(line));
    }

    return response.json();
  }
}
