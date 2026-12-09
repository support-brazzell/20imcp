const API_BASE_URL = "https://api.20i.com";

export class APIClient {
  constructor(private readonly apiKey: string) {}

  async get(path: string): Promise<unknown> {
    return this.request(path);
  }

  async checkStackCPUserExists(email: string): Promise<unknown> {
    return this.request("/reseller/*/explicitStackUserCheck", {
      method: "POST",
      body: JSON.stringify({ email }),
      headers: { "Content-Type": "application/json" },
    });
  }

  private async request(path: string, options: RequestInit = {}): Promise<unknown> {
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

    return response.json();
  }
}
