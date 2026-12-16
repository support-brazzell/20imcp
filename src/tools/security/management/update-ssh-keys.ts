import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const keysSchema = z.array(z.strictObject({ handle: z.string().min(1), key: z.string().min(1) }));
const handlesSchema = z.array(z.string().min(1));

export class UpdateSSHKeys extends Tool {
  protected readonly name = "update_ssh_keys";
  protected readonly config = {
    description: "Add public SSH keys and delete existing keys by handle. Removing keys can block SSH access.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      add: keysSchema.describe("Public keys to add"),
      delete: handlesSchema.describe("Key handles to delete"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/sshkeys`, {
      add: keysSchema.parse(args.add), delete: handlesSchema.parse(args.delete),
    }));
  }
}
