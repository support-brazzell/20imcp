import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const duration = z.string().regex(/^A\d+$/).nullable().optional();
const settingsSchema = z.strictObject({
  css: duration, documents: duration, dynamic: duration, fonts: duration, images: duration, javascript: duration, media: duration,
});

export class SetStackCacheSettings extends Tool {
  protected readonly name = "set_stackcache_settings";
  protected readonly config = {
    description: "Set StackCache durations for file categories. Each duration is seconds prefixed with A; changes affect cached site content.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      settings: settingsSchema.describe("Cache durations by category"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/stackCache`, settingsSchema.parse(args.settings)));
  }
}
