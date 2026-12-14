export interface Resume {
  id: string;
  title: string;
  version: string | null;
  language: string | null;
  url: string | null;
  notes: string | null;
  archived: boolean;
  usageCount: number | null;
}

export interface SiteContent {
  draft: unknown;
  published: unknown;
  publishedAt: string | null;
  updatedAt: string;
}

const RESUME = "id title version language url notes archived usageCount";
export const Q_RESUMES = `{ resumes(includeArchived: true) { ${RESUME} } }`;
export const Q_LANDING = `{ landingContent { draft published publishedAt updatedAt } }`;

export const M_LOGIN = `mutation($email: String!, $password: String!) { login(email: $email, password: $password) { token } }`;
export const M_CREATE_RESUME = `mutation($input: ResumeInput!) { createResume(input: $input) { id } }`;
export const M_UPDATE_RESUME = `mutation($id: ID!, $input: ResumeInput!) { updateResume(id: $id, input: $input) { id } }`;
export const M_DELETE_RESUME = `mutation($id: ID!) { deleteResume(id: $id) }`;
export const M_SAVE_DRAFT = `mutation($content: JSON!) { saveLandingDraft(content: $content) { updatedAt } }`;
export const M_PUBLISH = `mutation($content: JSON!) { publishLanding(content: $content) { publishedAt } }`;

export const M_REQUEST_LOGIN_CODE = `mutation($email: String!) { requestLoginCode(email: $email) }`;
export const M_LOGIN_WITH_CODE = `mutation($email: String!, $code: String!) { loginWithCode(email: $email, code: $code) { token } }`;
export const M_LOGOUT = `mutation { logout }`;
