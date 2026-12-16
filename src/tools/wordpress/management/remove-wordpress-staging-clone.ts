import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const cloneIDSchema = z.number().int().safe();

export class RemoveWordPressStagingClone extends Tool {
  protected readonly name = "remove_wordpress_staging_clone";
  protected readonly config = {
    description: "Remove a WordPress staging clone by ID. This deletes the staging clone.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      cloneID: cloneIDSchema.describe("Staging clone ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressStagingRemoveClone`, { id: cloneIDSchema.parse(args.cloneID) }));
  }
}
