import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetCloudServerPackageLimits extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cloud_server_package_limits";
  protected readonly config = {
    description: "Retrieve the remaining package creation allowance for a Cloud Server.",
    inputSchema: { cloudServerID: idSchema.describe("Cloud Server ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/managed_vps/${pathID(args.cloudServerID)}/limits`, {}));
  }
}
