import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class SetPHPRuntimeConfiguration extends Tool {
  protected readonly name = "set_php_runtime_configuration";
  protected readonly config = {
    description: "Save package-wide PHP-FPM settings by enabling or disabling ionCube Loader. This changes runtime configuration; applications such as WHMCS may require ionCube.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      ioncube_enabled: z.boolean().describe("Whether to enable ionCube Loader."),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const ioncubeEnabled = z.boolean().parse(args.ioncube_enabled);
    return jsonResult(await this.api.post(`/package/${packageID}/web/phpRuntimeConfig`, {
      ioncube_enabled: ioncubeEnabled,
    }));
  }
}
