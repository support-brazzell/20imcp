import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class SearchDomains extends Tool {
  static readonly readOnly = true;
  protected readonly name = "search_domains";
  protected readonly config = {
    description: "Search for a domain, comma-separated domain names, or a prefix across TLDs. Subject to 20i usage limits; excessive requests can block searches for up to 24 hours.",
    inputSchema: { search: idSchema.describe("A domain name, comma-separated domain names, or a prefix") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.searchDomains(pathID(args.search)));
  }
}
