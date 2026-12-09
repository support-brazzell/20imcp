import { z } from "zod";
import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class GetStackCPUserConfiguration extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_stackcp_user_configuration";
  protected readonly config = {
    description: "Retrieve StackCP users, contacts, grants, services and FTP restrictions.",
    inputSchema: {
      topLevel: z.boolean().optional().describe("Only include top-level services"),
      skipUserDetail: z.boolean().optional().describe("Omit users and FTP locks for faster results"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const query = new URLSearchParams();
    if (typeof args.topLevel === "boolean") query.set("topLevel", String(args.topLevel));
    if (typeof args.skipUserDetail === "boolean") query.set("skipUserDetail", String(args.skipUserDetail));
    const suffix = query.size ? `?${query}` : "";
    return jsonResult(await this.api.get(`/reseller/*/susers${suffix}`));
  }
}
