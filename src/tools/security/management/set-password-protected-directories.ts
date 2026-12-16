import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const directorySchema = z.string().min(1).refine(
  (value) => !/^(?:[\\/]|[a-z]:)/i.test(value) && !value.split(/[\\/]/).includes(".."),
  "Directory must be relative to the hosting home and cannot contain .. segments",
);
const directoriesSchema = z.array(z.strictObject({
  directory: directorySchema,
  username: z.string().min(1),
  password: z.string().min(1),
}));

export class SetPasswordProtectedDirectories extends Tool {
  protected readonly name = "set_password_protected_directories";
  protected readonly config = {
    description: "Set HTTP password-protected directories. This changes access controls and may replace existing settings; passwords are sensitive.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      directories: directoriesSchema.describe("Directories relative to the hosting home and their credentials"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/passwordProtection`, {
      directories: directoriesSchema.parse(args.directories),
    }));
  }
}
