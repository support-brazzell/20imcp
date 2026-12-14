import { z } from "zod";
import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class GetPackageTypeDefaultPages extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_type_default_pages";
  protected readonly config = {
    description: "Retrieve custom and platform default pages for a package type without modifying them.",
    inputSchema: { packageTypeID: z.string().min(1).describe("Package type ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.getPackageTypeDefaultPages(z.string().min(1).parse(args.packageTypeID)));
  }
}
