// Mirrors ~/Work/NikolasPsaroudakisCV/src/types.ts, the shape of src/data/cv.json.

export interface CvEntry {
  date: string;
  title: string;
  organization: string | null;
  extra: string | null;
  tags: string[] | null;
  id: string | number;
  type?: string;
  featured?: boolean;
}

export interface CvSectionData {
  label: string;
  entries: CvEntry[];
}

export interface CvSkillGroup {
  label: string;
  items: string[];
}

export interface CvSkillsData {
  label: string;
  groups: CvSkillGroup[];
}

export interface CvData {
  summary?: string[];
  sections: CvSectionData[];
  skills: CvSkillsData;
}
