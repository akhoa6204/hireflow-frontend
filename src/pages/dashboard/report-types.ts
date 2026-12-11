type Count = { _count: { _all: number } };

export type ReportJob = {
  jobGroupId: string;
  job: { id: string; title: string; code?: string; status: string };
  quota: number;
  applications: number;
  hired: number;
  hiredAllTime: number;
};

export type ReportData = {
  scope: "mine" | "group";
  totals: { applications: number; active: number; hired: number; rejected: number };
  timeToHire: { avgDays: number | null; hires: number };
  funnel: { stage: string; count: number }[];
  hiredBySource: { source: string; count: number }[];
  jobs: ReportJob[];
  owners: ({ ownerId: string; ownerName: string | null; status: string } & Count)[];
  sources: ({ source: string } & Count)[];
};
