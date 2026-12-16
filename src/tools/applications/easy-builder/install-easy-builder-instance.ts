import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const subdirectorySchema = z.string().refine(
  (value) => !/^(?:[\\/]|[a-z]:)/i.test(value) && !value.split(/[\\/]/).includes(".."),
  "Subdirectory must remain inside public_html",
);

export class InstallEasyBuilderInstance extends Tool {
  protected readonly name = "install_easy_builder_instance";
  protected readonly config = {
    description: "Install an Easy Builder instance in a public_html subdirectory. This changes the hosted site.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"), instanceID: idSchema.describe("Easy Builder instance ID"),
      subdirectory: subdirectorySchema.describe("Subdirectory within public_html"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/easyBuilderInstanceInstall`, {
      instanceId: idSchema.parse(args.instanceID), subdirectory: subdirectorySchema.parse(args.subdirectory),
    }));
  }
}
