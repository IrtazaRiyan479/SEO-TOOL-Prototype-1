export type Role = "OWNER" | "ADMIN" | "EDITOR" | "VIEWER";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  workspaceId: string;
  workspaceName: string;
  totpEnabled: boolean;
  isSampleWorkspace: boolean;
}

export interface TeamMember {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: "active" | "invited" | "disabled";
  lastLoginAt: string | null;
}
