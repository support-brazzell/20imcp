import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetCustomPHPDirectives extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_custom_php_directives";
  protected readonly config = {
    description: "Retrieve custom PHP INI directives for a PHP configuration ID.",
    inputSchema: {
      packageId: idSchema.describe("Package ID or a domain on the package"),
      phpConfigId: idSchema.describe("PHP configuration ID"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/phpConfig/${pathID(args.phpConfigId)}`));
  }
}
