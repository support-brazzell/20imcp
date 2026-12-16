import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";
import { cloudUpgradeConfigurationSchema } from "../limits/cloud-upgrade-configuration.js";

export class UpgradeCloudServer extends Tool {
  protected readonly name = "upgrade_cloud_server";
  protected readonly config = {
    description: "Upgrade a Cloud Server to a specification. This immediately charges the 20i account balance; preview the price first.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      cloudServerID: idSchema.describe("Cloud Server ID"),
      configuration: cloudUpgradeConfigurationSchema.describe("Proposed CPU, disk GB, RAM GB, spec and zone"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/upgradeCloudServer`, {
      serverId: idSchema.parse(args.cloudServerID), configuration: cloudUpgradeConfigurationSchema.parse(args.configuration),
    }));
  }
}
