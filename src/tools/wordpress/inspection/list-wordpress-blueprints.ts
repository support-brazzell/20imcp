import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class ListWordPressBlueprints extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_wordpress_blueprints";
  protected readonly config = {
    description: "List the current user's WordPress blueprints for accessible WordPress packages.",
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/wordpress_blueprint"));
  }
}
