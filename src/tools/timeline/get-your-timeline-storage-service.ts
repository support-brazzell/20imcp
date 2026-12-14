import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetYourTimelineStorageService extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_your_timeline_storage_service";
  protected readonly config = {
    description: "Retrieve a reseller Timeline Storage service. Read-only.",
    inputSchema: { resellerID: idSchema },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };
  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/reseller/${pathID(args.resellerID)}/timelineStorage`));
  }
}
