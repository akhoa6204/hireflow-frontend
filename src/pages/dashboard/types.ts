export type Period = "week" | "month" | "quarter";

type Attendee = { email: string; type: "CANDIDATE" | "INTERVIEWER" | "ORGANIZER"; response: string; name: string | null };

export type InterviewCard = {
  id: string;
  startAt: string;
  endAt: string;
  mode: "ONLINE" | "OFFLINE";
  meetLink: string | null;
  location: string | null;
  status: string;
  application: { id: string; candidate: { fullName: string }; job: { title: string; code: string } };
  attendees: Attendee[];
};

export type ProposalCard = {
  id: string;
  proposedStatus: string;
  createdAt: string;
  proposer: { fullName: string };
  application: { id: string; candidate: { fullName: string }; job: { title: string; code: string } };
};

export type JobRow = {
  jobGroupId: string;
  id: string;
  code: string;
  title: string;
  status: string;
  deadline: string | null;
  createdAt: string;
  quota: number;
  hired: number;
  stages: Partial<Record<string, number>>;
};

export type RecruitmentSummary = {
  role: "HR_LEAD" | "RECRUITER";
  period: Period;
  kpis: {
    openJobs: number;
    jobsNearDeadline: number;
    quota: number;
    hired: number;
    activeApplications: number;
    newApplications: number;
    previousApplications: number;
    interviewsInPeriod: number;
    interviewsToday: number;
    unconfirmedInterviews: number;
    pendingProposals: number;
    avgTimeToHireDays: number | null;
  };
  tasks: {
    screeningNew: number;
    missingFeedback: { count: number; items: InterviewCard[] };
    pendingProposals: { count: number; items: ProposalCard[] };
    unconfirmedInterviews: { count: number; items: InterviewCard[] };
    pendingIntakes: number;
  };
  funnel: { stage: string; count: number }[];
  jobs: JobRow[];
  schedule: InterviewCard[];
};

type Named = { id: string; name: string };
type Integration = { enabled: boolean; configured: boolean };

export type AdminSummary = {
  role: "ADMIN";
  accounts: { statuses: { status: string; _count: { _all: number } }[]; roles: { role: string; _count: { _all: number } }[] };
  kpis: {
    activeAccounts: number;
    invitedAccounts: number;
    groups: number;
    groupsWithoutLead: number;
    openJobs: number;
    activeApplications: number;
    newApplications: number;
  };
  integrations: { google: Integration; smtp: Integration; cloudinary: Integration };
  tasks: {
    staleInvites: { id: string; fullName: string; createdAt: string }[];
    groupsWithoutLead: Named[];
    groupsWithoutBackup: Named[];
    leadTransitions: Named[];
    deactivatedOwners: { id: string; fullName: string | null; activeApplications: number }[];
  };
  groups: {
    id: string;
    name: string;
    lead: { id: string; fullName: string } | null;
    members: number;
    openJobs: number;
    activeApplications: number;
    driveBackup: boolean;
    leadTransitionPending: boolean;
  }[];
};

export type DashboardSummary = RecruitmentSummary | AdminSummary;
