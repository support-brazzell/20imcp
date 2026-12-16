import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetSSHKeys extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_ssh_keys";
  protected readonly config = {
    description: "Retrieve public SSH keys registered on a package virtual host.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/sshkeys`));
  }
}
