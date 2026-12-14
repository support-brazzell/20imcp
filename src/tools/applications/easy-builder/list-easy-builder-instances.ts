import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ListEasyBuilderInstances extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_easy_builder_instances";
  protected readonly config = {
    description: "List Easy Builder instances on a package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/easyBuilderInstance`));
  }
}
