import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";
import { cloudUpgradeConfigurationSchema } from "./cloud-upgrade-configuration.js";

export class GetCloudServerUpgradePrice extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cloud_server_upgrade_price";
  protected readonly config = {
    description: "Preview the price for a Cloud Server upgrade without placing an order.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      cloudServerID: idSchema.describe("Cloud Server ID"),
      configuration: cloudUpgradeConfigurationSchema.describe("Proposed CPU, disk GB, RAM GB, spec and zone"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/upgradeCloudServerPre`, {
      serverId: idSchema.parse(args.cloudServerID), configuration: cloudUpgradeConfigurationSchema.parse(args.configuration),
    }));
  }
}
