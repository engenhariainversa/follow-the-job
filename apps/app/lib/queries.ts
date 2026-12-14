import type {
  ApplicationChannel,
  ApplicationStatus,
  ContactOrigin,
  FollowUpDirection,
} from "@repo/types";

export interface Resume {
  id: string;
  title: string;
  version: string | null;
  language: string | null;
  url: string | null;
  archived: boolean;
}

export interface FollowUp {
  id: string;
  date: string;
  direction: FollowUpDirection;
  channel: ApplicationChannel;
  note: string | null;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  jobUrl: string | null;
  location: string | null;
  salary: string | null;
  appliedAt: string;
  status: ApplicationStatus;
  origin: ContactOrigin;
  originDetail: string | null;
  channel: ApplicationChannel;
  channelDetail: string | null;
  resume: Resume | null;
  answers: string | null;
  contactName: string | null;
  contactEmail: string | null;
  respondedAt: string | null;
  responseSummary: string | null;
  notes: string | null;
  followUps: FollowUp[];
  needsFollowUp: boolean;
  daysSinceLastContact: number;
}

export interface Stats {
  total: number;
  open: number;
  responded: number;
  responseRate: number;
  needsFollowUp: number;
  byStatus: { key: string; count: number }[];
  byOrigin: { key: string; count: number }[];
  byChannel: { key: string; count: number }[];
  respondedByOrigin: { key: string; count: number }[];
}

const RESUME = "id title version language url archived";
const APPLICATION = `id company role jobUrl location salary appliedAt status origin originDetail channel channelDetail
  resume { ${RESUME} } answers contactName contactEmail respondedAt responseSummary notes
  followUps { id date direction channel note } needsFollowUp daysSinceLastContact`;

export const Q_APPLICATIONS = `query($filter: ApplicationFilter) { applications(filter: $filter) { ${APPLICATION} } }`;
export const Q_APPLICATION = `query($id: ID!) { application(id: $id) { ${APPLICATION} } }`;
export const Q_STATS = `{ applicationStats { total open responded responseRate needsFollowUp
  byStatus { key count } byOrigin { key count } byChannel { key count } respondedByOrigin { key count } } }`;
export const Q_RESUMES = `{ resumes { ${RESUME} } }`;
export const Q_ME = `{ me { id email name } }`;

export const M_LOGIN = `mutation($email: String!, $password: String!) { login(email: $email, password: $password) { token } }`;
export const M_CREATE = `mutation($input: ApplicationInput!) { createApplication(input: $input) { id } }`;
export const M_UPDATE = `mutation($id: ID!, $input: ApplicationInput!) { updateApplication(id: $id, input: $input) { id } }`;
export const M_DELETE = `mutation($id: ID!) { deleteApplication(id: $id) }`;
export const M_ADD_FOLLOW_UP = `mutation($applicationId: ID!, $input: FollowUpInput!) { addFollowUp(applicationId: $applicationId, input: $input) { id } }`;
export const M_DELETE_FOLLOW_UP = `mutation($id: ID!) { deleteFollowUp(id: $id) { id } }`;

export const M_REQUEST_LOGIN_CODE = `mutation($email: String!) { requestLoginCode(email: $email) }`;
export const M_LOGIN_WITH_CODE = `mutation($email: String!, $code: String!) { loginWithCode(email: $email, code: $code) { token } }`;
export const M_LOGOUT = `mutation { logout }`;
export const M_REQUEST_EMAIL_CHANGE = `mutation($email: String!) { requestEmailChange(email: $email) }`;
export const M_CONFIRM_EMAIL_CHANGE = `mutation($code: String!) { confirmEmailChange(code: $code) { id email } }`;
export const M_REVOKE_OTHER_SESSIONS = `mutation { revokeOtherSessions }`;
export const M_REVOKE_SESSION = `mutation($id: ID!) { revokeSession(id: $id) }`;
export const Q_ACCOUNT = `{ me { id email name } sessions { id client userAgent ip method createdAt lastSeenAt current } }`;

export interface SessionInfo {
  id: string;
  client: string | null;
  userAgent: string | null;
  ip: string | null;
  method: string;
  createdAt: string;
  lastSeenAt: string;
  current: boolean;
}
