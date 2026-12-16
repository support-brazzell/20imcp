import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const settingsSchema = z.record(z.string().min(1), z.json()).describe(
  "Map keyed by backup_id: each snapshot slot ID to the configuration fields to update. The 20i documentation types each value as \"anything\" and does not name the configuration fields.",
);

export class UpdateVPSBackupSettings extends Tool {
  protected readonly name = "update_vps_backup_settings";
  protected readonly config = {
    description: "Update the configuration of one or more VPS snapshot slots. Pass a map of backup IDs to their updated settings.",
    inputSchema: {
      vpsID: idSchema.describe("VPS ID from List VPS."),
      settings: settingsSchema,
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const settings = settingsSchema.parse(args.settings);
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/backups`, settings));
  }
}
