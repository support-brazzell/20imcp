import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const countriesSchema = z.array(z.string().length(2));

export class SetBlockedCountries extends Tool {
  protected readonly name = "set_blocked_countries";
  protected readonly config = {
    description: "Replace a virtual host's country blocking rule. Use access='allow' to allow only listed countries; any other access value blocks them. An empty countries array removes all restrictions.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain name on the package"),
      access: z.string().min(1).describe("Use 'allow' to allow listed countries; any other value blocks them."),
      countries: countriesSchema.describe("ISO 3166-1 alpha-2 country codes; an empty array clears restrictions."),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const access = z.string().min(1).parse(args.access);
    const countries = countriesSchema.parse(args.countries);
    return jsonResult(await this.api.post(`/package/${packageID}/web/blockedCountries`, { access, countries }));
  }
}
