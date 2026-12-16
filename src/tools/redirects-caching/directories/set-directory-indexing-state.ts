import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetDirectoryIndexingState extends Tool {
  protected readonly name = "set_directory_indexing_state";
  protected readonly config = {
    description: "Enable or disable directory indexing. Enabling it can expose directory file listings to visitors.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package"), enabled: z.boolean().describe("Whether directory indexing is enabled") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/directoryIndexing`, { value: z.boolean().parse(args.enabled) }));
  }
}
