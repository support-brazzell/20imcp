import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";
export class AmendWordPressPlugin extends Tool {
  protected readonly name = "amend_wordpress_plugin";
  protected readonly config = {
    description: "Set a WordPress plugin to activate or deactivate it, or remove it. Removing a plugin changes the site and may be irreversible; activation can affect site behavior.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      name: z.string().min(1).describe("The plugin name"),
      type: z.enum(["activate", "deactivate", "remove"]).describe("Operation to perform on the plugin"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const body = {
      name: z.string().min(1).parse(args.name),
      type: z.enum(["activate", "deactivate", "remove"]).parse(args.type),
    };
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressPlugins`, body));
  }
}
