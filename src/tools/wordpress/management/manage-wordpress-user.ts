import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const userSchema = z.strictObject({
  displayName: z.string().min(1),
  password: z.string().min(1),
  email: z.string().min(1),
  login: z.string().min(1),
  roles: z.string().nullable().optional(),
});
const actionSchema = z.enum(["create", "changePassword", "remove"]);
const textOption = z.string().min(1).optional();
const requestSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("create"), user: userSchema }),
  z.strictObject({ action: z.literal("changePassword"), userID: z.string().min(1), password: z.string().min(1) }),
  z.strictObject({ action: z.literal("remove"), userID: z.string().min(1) }),
]);

export class ManageWordPressUser extends Tool {
  protected readonly name = "manage_wordpress_user";
  protected readonly config = {
    description: "Create a WordPress user, change a user password, or remove a user. Administrator or custom roles require manageWpAdminUsers.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      action: actionSchema.describe("User operation"),
      user: userSchema.optional().describe("Required only when creating a user"),
      userID: textOption.describe("Required for password changes and removal"),
      password: textOption.describe("New password, required only for password changes"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const { packageID, ...input } = args;
    const request = requestSchema.parse(input);
    let body: Record<string, unknown>;
    if (request.action === "create") {
      const { displayName, email, login, password, roles } = request.user;
      body = {
        type: "create",
        user: { display_name: displayName, user_email: email, user_login: login, password, ...(roles === undefined ? {} : { roles }) },
      };
    } else {
      body = {
        type: request.action,
        ID: request.userID,
        ...(request.action === "changePassword" ? { password: request.password } : {}),
      };
    }
    return jsonResult(await this.api.post(`/package/${pathID(packageID)}/web/wordpressUsers`, body));
  }
}
