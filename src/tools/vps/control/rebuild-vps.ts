import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const booleanOption = z.boolean().nullable().optional();
const stringOption = z.string().nullable().optional();
const osIDSchema = z.number().int().safe().nullable().optional();

export class RebuildVPS extends Tool {
  protected readonly name = "rebuild_vps";
  protected readonly config = {
    description: "Reinstall the VPS operating system. This irreversibly wipes the OS disk and interrupts service. Linux and Windows cannot be interchanged; Windows requires an existing licence. A changed cPanel tier may update its licence.",
    inputSchema: {
      vpsID: idSchema.describe("VPS ID"),
      cpanel: booleanOption.describe("Include cPanel if an add-on is present"),
      cpanelCode: stringOption.describe("Optional cPanel product specification"),
      osVariant: stringOption.describe("Optional libvirt OS variant"),
      vpsOSID: osIDSchema.describe("Optional OS ID within the current OS type"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const cpanel = booleanOption.parse(args.cpanel);
    const cpanelCode = stringOption.parse(args.cpanelCode);
    const osVariant = stringOption.parse(args.osVariant);
    const vpsOSID = osIDSchema.parse(args.vpsOSID);
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/rebuild`, {
      ...(cpanel === undefined ? {} : { cpanel }),
      ...(cpanelCode === undefined ? {} : { cpanelCode }),
      ...(osVariant === undefined ? {} : { osVariant }),
      ...(vpsOSID === undefined ? {} : { VpsOsId: vpsOSID }),
    }));
  }
}
