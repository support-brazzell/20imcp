import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetCloudTimelineUpgradePrice extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cloud_timeline_upgrade_price";
  protected readonly config = {
    description: "Preview the price of adding a Cloud Server Timeline storage upgrade without placing an order.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      cloudServerID: idSchema.describe("Cloud Server ID"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/cloudServerAddTimelineUpgradePre`, { serverId: idSchema.parse(args.cloudServerID) }));
  }
}
