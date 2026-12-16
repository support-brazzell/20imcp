import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const idsSchema = z.array(z.string().regex(/^[1-9]\d*$/)).min(1);

export class RemoveSSLCertificates extends Tool {
  protected readonly name = "remove_ssl_certificates";
  protected readonly config = {
    description: "Delete SSL certificates from a package by ServerAliasCertificateId. This can break HTTPS for affected sites.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      certificateIDs: idsSchema.describe("Positive decimal ServerAliasCertificateId values"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/certificates`, { delete: idsSchema.parse(args.certificateIDs) }));
  }
}
