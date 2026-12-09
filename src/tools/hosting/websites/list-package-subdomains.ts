import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ListPackageSubdomains extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_package_subdomains";
  protected readonly config = {
    description: "List a hosting package's subdomains and document roots.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/subdomains`));
  }
}
