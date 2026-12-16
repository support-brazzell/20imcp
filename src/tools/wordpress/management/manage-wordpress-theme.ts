import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const actionSchema = z.enum(["activate", "deactivate", "remove"]);

export class ManageWordPressTheme extends Tool {
  protected readonly name = "manage_wordpress_theme";
  protected readonly config = {
    description: "Activate, deactivate, or remove a WordPress theme. Removing a theme deletes it from the installation.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      action: actionSchema.describe("Theme operation"),
      name: z.string().min(1).describe("Theme name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressThemes`, {
      type: actionSchema.parse(args.action), name: z.string().min(1).parse(args.name),
    }));
  }
}
