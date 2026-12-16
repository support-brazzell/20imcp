import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID, subserviceStatusSchema } from "../../../helpers/index.js";

export class SetPackageServiceStatus extends Tool {
  protected readonly name = "set_package_service_status";
  protected readonly config = {
    description: "Activate or deactivate package subservices. Deactivation interrupts services; repeated reactivation can revoke all your deactivations.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"), subservices: subserviceStatusSchema.describe("Map of subservice names to enabled states"),
      includeRepeated: z.boolean().describe("On reactivation revoke all your deactivations rather than only the current one"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/userStatus`, {
      subservices: subserviceStatusSchema.parse(args.subservices), includeRepeated: z.boolean().parse(args.includeRepeated),
    }));
  }
}
