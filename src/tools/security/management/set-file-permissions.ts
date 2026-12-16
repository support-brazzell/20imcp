import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const filesSchema = z.strictObject({
  file: z.string().min(1).refine((value) => !value.split(/[\\/]/).includes(".."), "Path cannot contain .. segments"),
  perms: z.number().int().safe(),
});
const checkIDSchema = z.number().int().positive().safe();

export class SetFilePermissions extends Tool {
  protected readonly name = "set_file_permissions";
  protected readonly config = {
    description: "Set file permissions using a positive permission scan ID. Incorrect permissions can break access or weaken security.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      permissionCheckID: checkIDSchema.describe("Positive ID returned by the permission scan"),
      files: filesSchema.describe("File path and integer permissions; paths may not contain .. segments"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/filePermissions`, {
      permissionCheckId: checkIDSchema.parse(args.permissionCheckID), files: filesSchema.parse(args.files),
    }));
  }
}
