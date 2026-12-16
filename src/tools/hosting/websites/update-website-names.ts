import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const namesSchema = z.array(z.string().min(1));
const addSchema = z.union([namesSchema, z.record(z.string().min(1), z.string())]);
const primarySchema = z.string().min(1).nullable().optional();

export class UpdateWebsiteNames extends Tool {
  protected readonly name = "update_website_names";
  protected readonly config = {
    description: "Add or remove web names, optionally assigning document roots or changing the primary name. Adding an existing name updates its document root.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"),
      add: addSchema.describe("Names or a map from names to document root subdirectories"),
      remove: namesSchema.describe("Names to remove"),
      primaryName: primarySchema.describe("Optional new primary name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const primaryName = primarySchema.parse(args.primaryName);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/names`, {
      add: addSchema.parse(args.add), rem: namesSchema.parse(args.remove),
      ...(primaryName === undefined ? {} : { chg: primaryName }),
    }));
  }
}
