import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const passwordSchema = z.string().min(1);

export class CreateMSSQLDatabase extends Tool {
  protected readonly name = "create_mssql_database";
  protected readonly config = {
    description: "Create an MSSQL database and a user with the same name. This consumes a database slot and stores the supplied password for that user.",
    inputSchema: {
      packageID: idSchema.describe("Hosting package ID or domain reference"),
      name: z.string().min(1).describe("Database and user name"),
      password: passwordSchema.describe("Password for the database user"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const body = {
      name: z.string().min(1).parse(args.name),
      password: passwordSchema.parse(args.password),
    };
    return jsonResult(await this.api.post(`/package/${packageID}/web/mssqlDatabases`, body));
  }
}
