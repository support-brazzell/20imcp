import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const actionSchema = z.enum(["restart", "resend"]);
const authSchema = z.string().nullable().optional();
const configSchema = z.record(z.string(), z.json()).nullable().optional();

export class UpdateDomainTransfer extends Tool {
  protected readonly name = "update_domain_transfer";
  protected readonly config = {
    description: "Resend an incoming transfer approval email or cancel and restart the transfer. A supplied full configuration takes precedence over authInfo.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"), domainID: idSchema.describe("20i domain service ID or name"),
      action: actionSchema.describe("restart or resend"),
      authCode: authSchema.describe("Optional transfer authorisation code; sensitive"),
      configuration: configSchema.describe("Optional full transfer configuration; omitted to reuse the existing configuration"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const authCode = authSchema.parse(args.authCode);
    const configuration = configSchema.parse(args.configuration);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/updateTransfer`, {
      action: actionSchema.parse(args.action),
      ...(authCode === undefined ? {} : { authInfo: authCode === null ? null : { pw: authCode } }),
      ...(configuration === undefined ? {} : { configuration }),
    }));
  }
}
