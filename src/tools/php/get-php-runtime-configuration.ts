import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetPHPRuntimeConfiguration extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_php_runtime_configuration";
  protected readonly config = {
    description: "Retrieve package-wide PHP-FPM runtime settings for shared Linux or WordPress hosting.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/phpRuntimeConfig`));
  }
}
