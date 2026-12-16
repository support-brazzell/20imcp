import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const deleteSchema = z.array(idSchema).nullable().optional();
const upgradeSchema = z.record(z.string().min(1), z.string().min(1)).nullable().optional();

export class UpdatePackageAllowances extends Tool {
  protected readonly name = "update_package_allowances";
  protected readonly config = {
    description: "Delete StackCP user package allowances or change their bundle types and counts. Deletion and changes can affect users' hosting access.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      deleteIDs: deleteSchema.describe("Allowance IDs to delete"),
      upgrades: upgradeSchema.describe("Map of allowance ID to bundle type and allowance count"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const deleteIDs = deleteSchema.parse(args.deleteIDs);
    const upgrades = upgradeSchema.parse(args.upgrades);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/updateStackUserPackageAllowance`, {
      ...(deleteIDs === undefined ? {} : { "delete-id": deleteIDs }),
      ...(upgrades === undefined ? {} : { "upgrade-id": upgrades }),
    }));
  }
}
