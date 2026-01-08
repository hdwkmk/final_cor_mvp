import { SegmentType } from "@/data/surveyQuestions";

export interface CompanyInfo {
  industry: {
    major: string;
    minor: string;
  };
  region: {
    city: string;
    district: string;
  };
  surveyAnswers: Record<number, SegmentType>;
  segment: SegmentType;
}

export interface DiagnosisResult {
  type: string;
  description: string;
}

// ✅ UI에서 쓰는 category에 맞춰 정리
export type SolutionCategory =
  | "deposit"
  | "loan"
  | "forex"
  | "cashManagement" //(네 analyzeFinance에서 쓰고 있음)
  | "investment"
  | "card"; 

export interface SolutionRecommendation {
  id: string;
  category: SolutionCategory;
  name: string;
  description: string;
  matchScore: number;
  column?: string;

  icon?: string; // ✅ 추가: analyzeFinance에서 icon 넣어도 타입 에러 안 남
}

export interface FinanceAnalysisResult {
  diagnosis: DiagnosisResult;
  solutions: SolutionRecommendation[];
  rationale: string;
  similarCompanyStats: {
    count: number;
    commonPattern: string;
  };
  usageStats?: Record<string, number>;
}
