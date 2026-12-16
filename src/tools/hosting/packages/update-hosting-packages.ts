import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const ids = z.array(idSchema);
const map = z.record(z.string(), z.json());

export class UpdateHostingPackages extends Tool {
  protected readonly name = "update_hosting_packages";
  protected readonly config = {
    description: "Update package billing, labels, limits or bundle types, or delete packages. Deletions permanently remove hosted data and limit changes can disrupt services.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      ids: ids.describe("Known package IDs to update"), deleteIDs: ids.describe("Package IDs to delete"),
      billing: map.describe("Billing changes"), labels: map.describe("Labels by package"),
      limits: map.describe("Limit changes by package"), limitSet: map.describe("Whether limits are changed or removed"),
      packageBundleTypes: map.describe("Bundle type changes for IDs included in ids"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/updatePackage`, {
      id: ids.parse(args.ids), "delete-id": ids.parse(args.deleteIDs), billing: map.parse(args.billing),
      labels: map.parse(args.labels), limit: map.parse(args.limits), "limit-set": map.parse(args.limitSet),
      packageBundleTypes: map.parse(args.packageBundleTypes),
    }));
  }
}
