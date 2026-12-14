import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const passwordSchema = z.string().min(1);

export class CreateMYSQLDatabase extends Tool {
  protected readonly name = "create_mysql_database";
  protected readonly config = {
    description: "Create a MySQL database and a user with the same name. This consumes a database slot and stores the supplied password; allow_random permits a random suffix when the name is taken.",
    inputSchema: {
      packageID: idSchema.describe("Hosting package ID or domain reference"),
      name: z.string().min(1).describe("Database and user name"),
      password: passwordSchema.describe("Password for the database user"),
      allow_random: z.boolean().nullable().optional().describe("Allow a random database suffix if the name is taken"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const body = {
      name: z.string().min(1).parse(args.name),
      password: passwordSchema.parse(args.password),
      ...(args.allow_random === undefined ? {} : { allow_random: z.boolean().nullable().parse(args.allow_random) }),
    };
    return jsonResult(await this.api.post(`/package/${packageID}/web/mysqlDatabases`, body));
  }
}
