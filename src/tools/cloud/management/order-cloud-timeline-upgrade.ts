import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class OrderCloudTimelineUpgrade extends Tool {
  protected readonly name = "order_cloud_timeline_upgrade";
  protected readonly config = {
    description: "Add upgraded Timeline storage to a Cloud Server. This immediately charges the 20i balance unless the upgrade already exists; preview its price first.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      cloudServerID: idSchema.describe("Cloud Server ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/cloudServerAddTimelineUpgrade`, {
      serverId: idSchema.parse(args.cloudServerID),
    }));
  }
}
