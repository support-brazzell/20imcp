import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class CancelCloudTimelineUpgrade extends Tool {
  protected readonly name = "cancel_cloud_timeline_upgrade";
  protected readonly config = {
    description: "Cancel the Timeline storage upgrade for a Cloud Server. This changes the server's service configuration.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      cloudServerID: idSchema.describe("Cloud Server ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/cloudServerCancelTimelineUpgrade`, { serverId: idSchema.parse(args.cloudServerID) }));
  }
}
