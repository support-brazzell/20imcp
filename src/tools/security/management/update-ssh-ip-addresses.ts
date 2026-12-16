import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class UpdateSSHIPAddresses extends Tool {
  protected readonly name = "update_ssh_ip_addresses";
  protected readonly config = {
    description: "Add and delete SSH firewall IP addresses. Removing an address can block SSH access.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      add: z.string().describe("Address to add"),
      delete: z.string().describe("Address to delete"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/sshipaddress`, {
      add: z.string().parse(args.add), delete: z.string().parse(args.delete),
    }));
  }
}
