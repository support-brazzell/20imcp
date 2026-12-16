import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const namesSchema = z.array(z.string().min(1));
const addSchema = z.union([namesSchema, z.record(z.string().min(1), z.string())]);

export class UpdatePackageSubdomains extends Tool {
  protected readonly name = "update_package_subdomains";
  protected readonly config = {
    description: "Add or remove subdomains on a package, subject to the subdomain limit. www subdomains are rejected by the platform.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"),
      add: addSchema.describe("Subdomain names, or a map of subdomain names to document roots"),
      remove: namesSchema.describe("Subdomain names to remove"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/subdomains`, {
      add: addSchema.parse(args.add), rem: namesSchema.parse(args.remove),
    }));
  }
}
