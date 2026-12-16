import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class DeleteEasyBuilderInstance extends Tool {
  protected readonly name = "delete_easy_builder_instance";
  protected readonly config = {
    description: "Permanently remove an Easy Builder instance from the package.",
    inputSchema: { packageID: idSchema.describe("Package ID"), instanceID: idSchema.describe("Easy Builder instance ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/easyBuilderInstanceDelete`, { instanceId: idSchema.parse(args.instanceID) }));
  }
}
