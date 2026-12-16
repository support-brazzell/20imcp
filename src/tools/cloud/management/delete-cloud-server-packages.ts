import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const packageIDsSchema = z.array(idSchema).min(1);

export class DeleteCloudServerPackages extends Tool {
  protected readonly name = "delete_cloud_server_packages";
  protected readonly config = {
    description: "Permanently delete hosting packages and their files, databases and configuration from a Cloud Server. Packages with child sub-sites are skipped.",
    inputSchema: {
      cloudServerID: idSchema.describe("Cloud Server ID"),
      packageIDs: packageIDsSchema.describe("Package IDs to delete permanently"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/managed_vps/${pathID(args.cloudServerID)}/deleteWeb`, {
      "delete-id": packageIDsSchema.parse(args.packageIDs),
    }));
  }
}
