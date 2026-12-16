import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);

export class InstallExternalSSL extends Tool {
  protected readonly name = "install_external_ssl";
  protected readonly config = {
    description: "Install an externally issued SSL certificate and private key on a package server alias. The key is sensitive; an incorrect certificate can disrupt HTTPS.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      name: text.describe("Domain name covered by the certificate"),
      certificate: text.describe("Certificate in PEM format"),
      key: text.describe("Private key in PEM format; sensitive"),
      ca: text.describe("CA bundle or intermediate certificate in PEM format"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/externalSSL`, {
      name: text.parse(args.name), certificate: text.parse(args.certificate), key: text.parse(args.key), ca: text.parse(args.ca),
    }));
  }
}
