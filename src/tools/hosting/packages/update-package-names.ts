import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const namesOption = z.array(z.string().min(1)).nullable().optional();
const nameOption = z.string().min(1).nullable().optional();

export class UpdatePackageNames extends Tool {
  protected readonly name = "update_package_names";
  protected readonly config = {
    description: "Atomically add or remove package names and optionally change the primary name. Adding registered domains can remove their existing forwarding; the last name cannot be removed.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"),
      add: namesOption.describe("Names to add; www-prefixed names are rejected by 20i"),
      remove: namesOption.describe("Names to remove"),
      primaryName: nameOption.describe("New primary name for StackCP and FTP"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const add = namesOption.parse(args.add);
    const remove = namesOption.parse(args.remove);
    const primaryName = nameOption.parse(args.primaryName);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/names`, {
      ...(add === undefined ? {} : { add }), ...(remove === undefined ? {} : { rem: remove }),
      ...(primaryName === undefined ? {} : { chg: primaryName }),
    }));
  }
}
