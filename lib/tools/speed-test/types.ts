export type SpeedLevel = "fast" | "ok" | "slow" | "fail";

export type PageProbe = {
  path: string;
  title: string;
  ok: boolean;
  status: number;
  ms: number;
  htmlBytes: number;
  assetBytes: number;
  totalBytes: number;
  images: number;
  scripts: number;
  videos: number;
  cache: string | null;
  level: SpeedLevel;
  reason: string;
};

export type SectionProbe = {
  id: string;
  label: string;
  page: string;
  htmlBytes: number;
  assetBytes: number;
  images: number;
  videos: number;
  note: string;
};

export type SpeedReport = {
  testedAt: string;
  origin: string;
  score: number;
  label: string;
  averageMs: number;
  averageBytes: number;
  pages: PageProbe[];
  slowPages: PageProbe[];
  sections: SectionProbe[];
  findings: string[];
};

export type SpeedProgress = {
  type: "progress";
  index: number;
  total: number;
  path: string;
  title: string;
  state: "start" | "done";
  ms?: number;
  level?: SpeedLevel;
};
