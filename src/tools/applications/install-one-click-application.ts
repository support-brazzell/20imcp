import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const text = z.string().min(1);
const textOption = z.string().nullable().optional();
const directorySchema = z.string().refine(
  (value) => !/^(?:[\\/]|[a-z]:)/i.test(value) && !value.split(/[\\/]/).includes(".."),
  "Directory must be relative to the document root and cannot contain .. segments",
);
const installInputSchema = z.json().optional();

export class InstallOneClickApplication extends Tool {
  protected readonly name = "install_one_click_application";
  protected readonly config = {
    description: "Install a one-click application on a domain. This changes the site and may create a database; the response can contain a password. Installation inputs depend on the application.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"), domain: text.describe("Domain to install to"),
      httpsDomain: z.string().describe("HTTPS domain if different, otherwise the value required by 20i"),
      oneclick: text.describe("One-click application name"),
      directory: directorySchema.describe("Directory relative to the document root"),
      licenceKey: textOption.describe("Optional licence key; sensitive"),
      installInput: installInputSchema.describe("Application-specific installation inputs"),
      installOptionsRevision: textOption.describe("Revision of approved catalogue options"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const licenceKey = textOption.parse(args.licenceKey);
    const installInput = installInputSchema.parse(args.installInput);
    const installOptionsRevision = textOption.parse(args.installOptionsRevision);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/oneclick`, {
      domain: text.parse(args.domain), httpsDomain: z.string().parse(args.httpsDomain),
      oneclick: text.parse(args.oneclick), directory: directorySchema.parse(args.directory),
      ...(licenceKey === undefined ? {} : { licenceKey }),
      ...(installInput === undefined ? {} : { installInput }),
      ...(installOptionsRevision === undefined ? {} : { installOptionsRevision }),
    }));
  }
}
