import { z } from "zod";
import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class UpdateResellerSettings extends Tool {
  protected readonly name = "update_reseller_settings";
  protected readonly config = {
    description: "Update reseller account settings. This changes malware and migration email preferences and the default domain auto-renewal behavior; domainAutoRenewDefault=false sets domains to cancel on renewal.",
    inputSchema: {
      domainAutoRenewDefault: z.boolean().describe("Whether domains default to auto-renewal; false means cancel on renewal."),
      malwareEmails: z.boolean().describe("Whether the reseller receives malware-related emails."),
      malwareEmailsStackCpUsers: z.boolean().describe("Whether associated StackCP users receive malware-related emails."),
      migrationCompleteEmails: z.boolean().describe("Whether the reseller receives migration-completion emails."),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post("/reseller/*", {
      domainAutoRenewDefault: args.domainAutoRenewDefault,
      malwareEmails: args.malwareEmails,
      malwareEmailsStackCpUsers: args.malwareEmailsStackCpUsers,
      migrationCompleteEmails: args.migrationCompleteEmails,
    }));
  }
}
