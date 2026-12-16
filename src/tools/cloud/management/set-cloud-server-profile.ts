import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const profileIDSchema = z.string().nullable().optional();

export class SetCloudServerProfile extends Tool {
  protected readonly name = "set_cloud_server_profile";
  protected readonly config = {
    description: "Apply a Cloud Server software optimisation profile. The server cannot host packages during this operation.",
    inputSchema: {
      cloudServerID: idSchema.describe("Cloud Server ID"),
      profile: z.string().min(1).describe("Optimisation profile"),
      profileID: profileIDSchema.describe("Optional platform profile ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const profileID = profileIDSchema.parse(args.profileID);
    return jsonResult(await this.api.post(`/managed_vps/${pathID(args.cloudServerID)}/profile`, {
      profile: z.string().min(1).parse(args.profile), ...(profileID === undefined ? {} : { profileId: profileID }),
    }));
  }
}
