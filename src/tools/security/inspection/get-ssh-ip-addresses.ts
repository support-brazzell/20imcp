import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetSSHIPAddresses extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_ssh_ip_addresses";
  protected readonly config = {
    description: "Retrieve IP addresses permitted to make SSH connections to the package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/sshipaddress`));
  }
}
