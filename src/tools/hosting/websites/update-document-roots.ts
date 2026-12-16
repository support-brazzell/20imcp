import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const rootsSchema = z.record(z.string().min(1), z.string());

export class UpdateDocumentRoots extends Tool {
  protected readonly name = "update_document_roots";
  protected readonly config = {
    description: "Change document root subdirectories for existing web names. This can change what a site serves.",
    inputSchema: { packageID: idSchema.describe("Package ID"), roots: rootsSchema.describe("Map of domain names to document root subdirectories") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/updateDocRoot`, { update: rootsSchema.parse(args.roots) }));
  }
}
