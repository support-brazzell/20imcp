import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class AddStackCPUserAllowancePackage extends Tool {
  protected readonly name = "add_stackcp_user_allowance_package";
  protected readonly config = {
    description: "Create a hosting package under a StackCP user's allowance and link it to that user. This creates a package; the allowance's type, location and limits apply.",
    inputSchema: {
      allowanceID: idSchema.describe("StackCP user package allowance ID"),
      domainName: z.string().describe("Primary domain name for the new package"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const allowanceID = pathID(args.allowanceID);
    return jsonResult(await this.api.post(
      `/reseller/*/stackUserPackageAllowance/${allowanceID}/addWeb`,
      { domain_name: args.domainName as string },
    ));
  }
}
