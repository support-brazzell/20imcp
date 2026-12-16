import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ResetCloudServerProfile extends Tool {
  protected readonly name = "reset_cloud_server_profile";
  protected readonly config = {
    description: "Reset the Cloud Server optimisation profile to the platform default. The server cannot host packages during this operation.",
    inputSchema: { cloudServerID: idSchema.describe("Cloud Server ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/managed_vps/${pathID(args.cloudServerID)}/profileReset`, {}));
  }
}
