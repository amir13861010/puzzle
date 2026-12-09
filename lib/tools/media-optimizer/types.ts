export type MediaFileStatus = "optimized" | "unchanged" | "skipped" | "failed" | "already";

export type MediaFileResult = {
  id: string;
  label: string;
  variant: string;
  status: MediaFileStatus;
  before: number;
  after: number;
  saved: number;
  note: string;
};

export type MediaOptimizeReport = {
  testedAt: string;
  examined: number;
  optimized: number;
  already: number;
  unchanged: number;
  skipped: number;
  failed: number;
  savedNow: number;
  savedTotal: number;
  items: MediaFileResult[];
};

export type MediaOptimizeProgress = {
  type: "progress";
  index: number;
  total: number;
  label: string;
  state: "start" | "done";
  status?: MediaFileStatus;
  saved?: number;
};
