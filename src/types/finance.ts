export interface CompanyInfo {
  industry: {
    major: string;
    minor: string;
  };
  region: {
    city: string;
    district: string;
  };
  financialPreference: {
    depositFocus: boolean;
    loanFocus: boolean;
    foreignExchange: boolean;
    digitalChannel: boolean;
  };
  fundPurpose: string;
}

export interface DiagnosisResult {
  type: string;
  description: string;
  score: number;
}

export interface SolutionRecommendation {
  id: string;
  category: 'deposit' | 'loan' | 'forex' | 'cashManagement';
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
