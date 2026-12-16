import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);
const textOption = text.nullable().optional();

export class AddPackageAllowance extends Tool {
  protected readonly name = "add_package_allowance";
  protected readonly config = {
    description: "Create a StackCP user package allowance. Optional inputs can immediately provision a site or assign an existing package.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      stackUser: text.describe("Stack user tuple, for example stack-user:456"),
      type: text.describe("Bundle type and allowance, optionally location, for example 12345-10-lhr"),
      domainProvision: textOption.describe("Optional domain to provision immediately"),
      manualAssign: textOption.describe("Optional existing package ID to assign"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const domainProvision = textOption.parse(args.domainProvision);
    const manualAssign = textOption.parse(args.manualAssign);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addStackUserPackageAllowance`, {
      stackUser: text.parse(args.stackUser), type: text.parse(args.type),
      ...(domainProvision === undefined ? {} : { domainProvision }),
      ...(manualAssign === undefined ? {} : { manualAssign }),
    }));
  }
}
