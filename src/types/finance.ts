import { SegmentType } from '@/data/surveyQuestions';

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
  score: number;
}

export interface SolutionRecommendation {
  id: string;
  category: 'deposit' | 'loan' | 'forex' | 'cashManagement' | 'investment';
  name: string;
  description: string;
  matchScore: number;
  icon: string;
}

export interface FinanceAnalysisResult {
  diagnosis: DiagnosisResult;
  solutions: SolutionRecommendation[];
  rationale: string;
  similarCompanyStats: {
    count: number;
    commonPattern: string;
  };
}
