import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetEasyBuilderTheme extends Tool {
  protected readonly name = "set_easy_builder_theme";
  protected readonly config = {
    description: "Apply a theme to an existing Easy Builder instance, changing its appearance.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"), instanceID: idSchema.describe("Easy Builder instance ID"),
      themeName: z.string().min(1).describe("Theme name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/easyBuilderTheme`, {
      instanceId: idSchema.parse(args.instanceID), themeName: z.string().min(1).parse(args.themeName),
    }));
  }
}
