import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListTimelineStorageServices extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_timeline_storage_services";
  protected readonly config = {
    description: "List Timeline Storage services. Read-only.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };
  protected async execute() {
    return jsonResult(await this.api.get("/timeline_storage"));
  }
}
