import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class ListVirtualNameserverServices extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_virtual_nameserver_services";
  protected readonly config = {
    description: "List summary information for virtual nameserver services.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/personal_nameserver"));
  }
}
