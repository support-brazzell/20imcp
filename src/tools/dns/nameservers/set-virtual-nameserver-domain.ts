import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const nameSchema = z.string().min(1);

export class SetVirtualNameserverDomain extends Tool {
  protected readonly name = "set_virtual_nameserver_domain";
  protected readonly config = {
    description: "Set the domain used for a virtual nameserver service. Automatically creates glue A/AAAA records and registers nameservers with relevant registries. The domain must already have DNS managed authoritatively by 20i in this account; otherwise the API returns false without saving changes.",
    inputSchema: {
      resellerID: idSchema.describe("Your reseller ID, or * to indicate yourself"),
      name: nameSchema.describe("Domain name to use, such as example.org"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(
      `/reseller/${pathID(args.resellerID)}/virtualNameserver`,
      { name: nameSchema.parse(args.name) },
    ));
  }
}
