import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const taskIDSchema = z.number().int().positive().safe();
const taskFields = {
  command: z.string().min(1), enabled: z.boolean(), mailTo: z.string(), timeSpec: z.string().min(1),
};
const newSchema = z.array(z.strictObject(taskFields)).optional();
const updateSchema = z.array(z.strictObject({ id: taskIDSchema, ...taskFields })).optional();
const deleteSchema = z.array(taskIDSchema).optional();

export class UpdateScheduledTasks extends Tool {
  protected readonly name = "update_scheduled_tasks";
  protected readonly config = {
    description: "Create, update, or delete scheduled tasks. Commands run on the hosting account; deleting or modifying tasks changes automation.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      create: newSchema.describe("Tasks to create"),
      update: updateSchema.describe("Tasks to update by positive ID"),
      deleteIDs: deleteSchema.describe("Positive task IDs to delete"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const create = newSchema.parse(args.create);
    const update = updateSchema.parse(args.update);
    const deleteIDs = deleteSchema.parse(args.deleteIDs);
    const toAPI = (task: NonNullable<z.infer<typeof newSchema>>[number]) => ({
      Command: task.command, Enabled: task.enabled, MailTo: task.mailTo, TimeSpec: task.timeSpec,
    });
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/tasks`, {
      ...(create === undefined ? {} : { new: { task: create.map(toAPI) } }),
      ...(update === undefined ? {} : { update: { task: update.map((task) => ({ id: task.id, ...toAPI(task) })) } }),
      ...(deleteIDs === undefined ? {} : { delete: { task: { id: deleteIDs } } }),
    }));
  }
}
