import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const configSchema = z.record(z.string().min(1), z.json());

export class UpdateCustomPHPDirectives extends Tool {
  protected readonly name = "update_custom_php_directives";
  protected readonly config = {
    description: "Replace custom PHP INI directives for a virtual host alias. Only allowed directives take effect; replacing settings can disrupt applications.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      phpConfigID: idSchema.describe("PHP configuration ID"),
      directives: configSchema.describe("Map of directive names to values; replaces the existing custom configuration"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/phpConfig/${pathID(args.phpConfigID)}/updateConfig`, {
      config: configSchema.parse(args.directives),
    }));
  }
}
