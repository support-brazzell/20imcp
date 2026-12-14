import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetWebTimelineStorageItem extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_web_timeline_storage_item";
  protected readonly config = {
    description: "Retrieve the web Timeline Storage item and its snapshot timestamps. Read-only.",
    inputSchema: { packageID: idSchema },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };
  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/timelineBackup/web`));
  }
}
