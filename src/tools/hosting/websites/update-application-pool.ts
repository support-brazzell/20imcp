import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const modeSchema = z.enum(["Integrated", "Classic"]);

export class UpdateApplicationPool extends Tool {
  protected readonly name = "update_application_pool";
  protected readonly config = {
    description: "Update Windows IIS application pool pipeline mode and runtime version. Changes can disrupt hosted applications.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"),
      pipelineMode: modeSchema.describe("IIS application pool pipeline mode"),
      runtimeVersion: z.string().min(1).describe("Application pool runtime version"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/windowsConfiguration`, {
      ApplicationPoolPipelineMode: modeSchema.parse(args.pipelineMode),
      ApplicationPoolRuntimeVersion: z.string().min(1).parse(args.runtimeVersion),
    }));
  }
}
