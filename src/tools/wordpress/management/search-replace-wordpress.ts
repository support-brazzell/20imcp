import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SearchReplaceWordPress extends Tool {
  protected readonly name = "search_replace_wordpress";
  protected readonly config = {
    description: "Run a WordPress search and replace. This can modify site data broadly; review the scope and take a backup first.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      search: z.string().min(1).describe("Text to find"),
      replace: z.string().describe("Replacement text; may be empty"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressSearchReplace`, {
      search: z.string().min(1).parse(args.search),
      replace: z.string().parse(args.replace),
    }));
  }
}
