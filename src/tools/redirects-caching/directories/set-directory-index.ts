import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetDirectoryIndex extends Tool {
  protected readonly name = "set_directory_index";
  protected readonly config = {
    description: "Set the ordered directory index filenames for a hosting package. This changes the site's DirectoryIndex behavior; at most five filenames are accepted.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      directoryIndex: z.array(z.string()).max(5).describe("Ordered list of index filenames; maximum five"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const body = { directoryIndex: z.array(z.string()).max(5).parse(args.directoryIndex) };
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/directoryIndex`, body));
  }
}
