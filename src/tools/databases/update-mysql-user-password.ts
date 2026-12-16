import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const userIDSchema = z.number().int().safe();

export class UpdateMySQLUserPassword extends Tool {
  protected readonly name = "update_mysql_user_password";
  protected readonly config = {
    description: "Change a MySQL user's password. Applications using the old password may lose database access.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      userID: userIDSchema.describe("Numeric MySQL user ID"),
      password: z.string().min(1).describe("New password; sensitive"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/mysqlUserPassword`, {
      user_id: userIDSchema.parse(args.userID), password: z.string().min(1).parse(args.password),
    }));
  }
}
