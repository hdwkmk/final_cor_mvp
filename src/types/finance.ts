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
}

// CSV 컬럼 기반 솔루션 추천
export interface SolutionRecommendation {
  id: string;
  category: 'deposit' | 'loan' | 'forex' | 'card' | 'investment';
  name: string; // CSV 컬럼 기반 명칭 (예: 요구불예금, 운전자금대출)
  description: string;
  matchScore: number; // 적합도 (0-100)
  column?: string; // 원본 CSV 컬럼명
}

export interface FinanceAnalysisResult {
  diagnosis: DiagnosisResult;
  solutions: SolutionRecommendation[];
  rationale: string;
  similarCompanyStats: {
    count: number;
    commonPattern: string;
  };
  usageStats?: Record<string, number>; // 컬럼별 사용률 (디버깅용)
}
