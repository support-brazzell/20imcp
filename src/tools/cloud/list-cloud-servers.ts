import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListCloudServers extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_cloud_servers";
  protected readonly config = {
    description: "List Cloud Servers for the authenticated reseller.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/managed_vps"));
  }
}
