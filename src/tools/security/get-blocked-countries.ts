import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetBlockedCountries extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_blocked_countries";
  protected readonly config = {
    description: "Retrieve the country-blocking configuration for a virtual host, including ISO alpha-2 country codes and block type.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain name on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/blockedCountries`));
  }
}
