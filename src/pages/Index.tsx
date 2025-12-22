import { useState } from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { DiagnosisForm } from '@/components/diagnosis/DiagnosisForm';
import { AnalysisLoading } from '@/components/diagnosis/AnalysisLoading';
import { ResultPage } from '@/components/result/ResultPage';
import { CompanyInfo, FinanceAnalysisResult } from '@/types/finance';
import { analyzeFinance } from '@/lib/analyzeFinance';

type AppState = 'landing' | 'form' | 'loading' | 'result';

const Index = () => {
  const [appState, setAppState] = useState<AppState>('landing');
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [analysisResult, setAnalysisResult] = useState<FinanceAnalysisResult | null>(null);

  const handleStartDiagnosis = () => {
    setAppState('form');
  };

  const handleFormSubmit = (data: CompanyInfo) => {
    setCompanyInfo(data);
    setAppState('loading');
  };

  const handleAnalysisComplete = () => {
    if (companyInfo) {
      const result = analyzeFinance(companyInfo);
      setAnalysisResult(result);
      setAppState('result');
    }
  };

  const handleRestart = () => {
    setCompanyInfo(null);
    setAnalysisResult(null);
    setAppState('landing');
  };

  const handleBackToLanding = () => {
    setAppState('landing');
  };

  return (
    <main>
      {appState === 'landing' && (
        <HeroSection onStart={handleStartDiagnosis} />
      )}
      {appState === 'form' && (
        <DiagnosisForm onSubmit={handleFormSubmit} onBack={handleBackToLanding} />
      )}
      {appState === 'loading' && (
        <AnalysisLoading onComplete={handleAnalysisComplete} />
      )}
      {appState === 'result' && companyInfo && analysisResult && (
        <ResultPage
          companyInfo={companyInfo}
          result={analysisResult}
          onRestart={handleRestart}
        />
      )}
    </main>
  );
};

export default Index;
