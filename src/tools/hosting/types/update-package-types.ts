import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const ids = z.array(idSchema);
const map = z.record(z.string(), z.json());
const optionalMap = map.nullable().optional();
const platformSchema = z.string().nullable().optional();

export class UpdatePackageTypes extends Tool {
  protected readonly name = "update_package_types";
  protected readonly config = {
    description: "Update or delete hosting package types, including limits, labels and automatic installation settings. Deletions and synchronised limits can affect many packages.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      deleteIDs: ids.describe("Package type IDs to delete"), ids: ids.describe("Package type IDs to update"),
      labels: map.describe("Labels keyed by type ID"), limits: map.describe("Limit changes keyed by type ID"),
      syncLimits: map.describe("Map of type IDs to true for limit synchronisation"),
      extraData: optionalMap.describe("Optional extra data by type ID"),
      installApps: optionalMap.describe("Optional application lists by type ID"),
      platform: platformSchema.describe("Optional platform"), welcomeEmail: optionalMap.describe("Optional welcome email settings by type ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const extraData = optionalMap.parse(args.extraData);
    const installApps = optionalMap.parse(args.installApps);
    const platform = platformSchema.parse(args.platform);
    const welcomeEmail = optionalMap.parse(args.welcomeEmail);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/updateWebType`, {
      "delete-id": ids.parse(args.deleteIDs), id: ids.parse(args.ids), labels: map.parse(args.labels),
      limit: map.parse(args.limits), syncLimits: map.parse(args.syncLimits),
      ...(extraData === undefined ? {} : { extraData }), ...(installApps === undefined ? {} : { installApps }),
      ...(platform === undefined ? {} : { platform }), ...(welcomeEmail === undefined ? {} : { welcomeEmail }),
    }));
  }
}
