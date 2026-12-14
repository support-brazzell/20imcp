import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ListEasyBuilderThemes extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_easy_builder_themes";
  protected readonly config = {
    description: "List Easy Builder themes available for a package.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/easyBuilderTheme`));
  }
}
