import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const nameSchema = z.string().min(1).max(255);

export class SetCloudServerName extends Tool {
  protected readonly name = "set_cloud_server_name";
  protected readonly config = {
    description: "Set a Cloud Server's human-readable name.",
    inputSchema: { cloudServerID: idSchema.describe("Cloud Server ID"), name: nameSchema.describe("New name, at most 255 characters") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/managed_vps/${pathID(args.cloudServerID)}/name`, { name: nameSchema.parse(args.name) }));
  }
}
