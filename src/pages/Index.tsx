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
  body: {
    companyInfo, // ✅ stable | loan | investment 그대로 전달
    // answers는 선택사항인데, 디버깅/추후 모델 개선용으로 같이 보내도 됨
    // answers: companyInfo.surveyAnswers, 
  },
});



        if (error) {
  console.error('Edge function error:', error);

  // ✅ 서버가 반환한 에러 바디(진짜 원인) 출력
  try {
    const text = await error.context.text();
    console.error('Edge function error body:', text);
  } catch (e) {
    console.error('No error body available');
  }

  toast.error('분석 중 오류가 발생했습니다. 다시 시도해주세요.');
  setAppState('form');
  return;
}


        console.log('함수 호출 결과:', data);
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
