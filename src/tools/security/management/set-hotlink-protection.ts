import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const boolOption = z.boolean().nullable().optional();
const textOption = z.string().nullable().optional();
const listOption = z.array(z.string()).nullable().optional();

export class SetHotlinkProtection extends Tool {
  protected readonly name = "set_hotlink_protection";
  protected readonly config = {
    description: "Set hotlink protection for the site, or clear it. Clearing removes the existing configuration and ignores other fields.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      clear: boolOption.describe("Remove the configuration"),
      allowDirect: boolOption.describe("Allow direct requests"),
      allowedHostnames: listOption.describe("Allowed referring hostnames"),
      redirectURL: textOption.describe("Redirect URL"),
      extensions: listOption.describe("Protected file extensions"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const clear = boolOption.parse(args.clear);
    const allowDirect = boolOption.parse(args.allowDirect);
    const allowedHostnames = listOption.parse(args.allowedHostnames);
    const redirectURL = textOption.parse(args.redirectURL);
    const extensions = listOption.parse(args.extensions);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/preventHotlinking`, {
      ...(clear === undefined ? {} : { clear }),
      ...(allowDirect === undefined ? {} : { AllowDirect: allowDirect }),
      ...(allowedHostnames === undefined ? {} : { AllowedHostnames: allowedHostnames }),
      ...(redirectURL === undefined ? {} : { RedirectURL: redirectURL }),
      ...(extensions === undefined ? {} : { Extensions: extensions }),
    }));
  }
}
