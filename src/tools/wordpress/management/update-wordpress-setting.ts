import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class UpdateWordPressSetting extends Tool {
  protected readonly name = "update_wordpress_setting";
  protected readonly config = {
    description: "Set a WordPress option. Changing site settings can affect availability or behavior.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      optionName: z.string().min(1).describe("WordPress option name"),
      optionValue: z.string().describe("New option value"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressSettings`, {
      option_name: z.string().min(1).parse(args.optionName),
      option_value: z.string().parse(args.optionValue),
    }));
  }
}
