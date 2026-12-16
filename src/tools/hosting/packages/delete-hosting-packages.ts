import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const packageIDsSchema = z.array(idSchema).min(1);

export class DeleteHostingPackages extends Tool {
  protected readonly name = "delete_hosting_packages";
  protected readonly config = {
    description: "Delete hosting packages by ID, permanently removing their hosted data. Packages with active migrations or dependencies may be skipped.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      packageIDs: packageIDsSchema.describe("Package IDs to delete"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/deleteWeb`, { "delete-id": packageIDsSchema.parse(args.packageIDs) }));
  }
}
