import { registerEnumType } from "@nestjs/graphql";
import {
  ApplicationChannel,
  ApplicationStatus,
  ContactOrigin,
  FollowUpDirection,
} from "@repo/database";

registerEnumType(ApplicationStatus, { name: "ApplicationStatus" });
registerEnumType(ContactOrigin, { name: "ContactOrigin" });
registerEnumType(ApplicationChannel, { name: "ApplicationChannel" });
registerEnumType(FollowUpDirection, { name: "FollowUpDirection" });

export {
  ApplicationChannel,
  ApplicationStatus,
  ContactOrigin,
  FollowUpDirection,
};
