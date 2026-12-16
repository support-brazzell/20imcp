import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const domainSchema = z.string().min(1).max(253).regex(/^[a-zA-Z0-9.-]+$/);
const domainsOption = z.array(domainSchema).nullable().optional();
const templateOption = domainSchema.nullable().optional();
const typeOption = z.number().int().safe().nullable().optional();

export class AddCloudServerPackage extends Tool {
  protected readonly name = "add_cloud_server_package";
  protected readonly config = {
    description: "Create a hosting package on a Cloud Server. This provisions a service and may have billing implications; a package template can clone files and databases.",
    inputSchema: {
      cloudServerID: idSchema.describe("Cloud Server ID"),
      domainName: domainSchema.describe("Primary domain name for the new site"),
      extraDomainNames: domainsOption.describe("Additional domain names"),
      packageTemplate: templateOption.describe("Domain name of an existing package to clone"),
      type: typeOption.describe("Optional package bundle type ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const extraDomainNames = domainsOption.parse(args.extraDomainNames);
    const packageTemplate = templateOption.parse(args.packageTemplate);
    const type = typeOption.parse(args.type);
    return jsonResult(await this.api.post(`/managed_vps/${pathID(args.cloudServerID)}/addWeb`, {
      domain_name: domainSchema.parse(args.domainName),
      ...(extraDomainNames === undefined ? {} : { extra_domain_names: extraDomainNames }),
      ...(packageTemplate === undefined ? {} : { packageTemplate }),
      ...(type === undefined ? {} : { type }),
    }));
  }
}
