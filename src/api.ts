const API_BASE_URL = "https://api.20i.com";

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
      throw new Error(`20i API request failed with HTTP ${response.status}`);
    }

    if (newlineDelimited) {
      const text = await response.text();
      return text.split(/\r?\n/).filter((line) => line.trim()).map((line) => JSON.parse(line));
    }

    return response.json();
  }
}
