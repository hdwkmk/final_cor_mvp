import { useState } from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { DiagnosisForm } from '@/components/diagnosis/DiagnosisForm';
import { AnalysisLoading } from '@/components/diagnosis/AnalysisLoading';
import { ResultPage } from '@/components/result/ResultPage';
import { CompanyInfo, FinanceAnalysisResult } from '@/types/finance';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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

  const handleAnalysisComplete = async () => {
    if (companyInfo) {
      try {
        const { data, error } = await supabase.functions.invoke('analyze-finance', {
          body: { companyInfo },
        });

        if (error) {
          console.error('Edge function error:', error);
          toast.error('분석 중 오류가 발생했습니다. 다시 시도해주세요.');
          setAppState('form');
          return;
        }

        setAnalysisResult(data as FinanceAnalysisResult);
        setAppState('result');
      } catch (err) {
        console.error('Analysis error:', err);
        toast.error('분석 중 오류가 발생했습니다.');
        setAppState('form');
      }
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
