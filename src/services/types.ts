export type Role = "ADMIN" | "HR_LEAD" | "RECRUITER";
export type User = {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  groupId: string | null;
  status: string;
};
export type Row = Record<string, any>;
