import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { companyInfo } = await req.json();
    
    console.log('Received company info:', JSON.stringify(companyInfo));

    // Get Python API URL from environment
    const pythonApiUrl = Deno.env.get('PYTHON_API_URL');
    
    if (!pythonApiUrl) {
      console.log('PYTHON_API_URL not configured, using mock response');
      // Return mock response if Python API is not configured
      return new Response(JSON.stringify(getMockAnalysis(companyInfo)), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Calling Python API:', pythonApiUrl);

    // Call external Python API
    const response = await fetch(`${pythonApiUrl}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(companyInfo),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Python API error:', response.status, errorText);
      throw new Error(`Python API returned ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    console.log('Python API response:', JSON.stringify(result));

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    console.error('Error in analyze-finance function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ 
      error: errorMessage,
      details: 'Failed to analyze finance data'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Mock analysis function for testing without Python API
function getMockAnalysis(companyInfo: any) {
  const segment = companyInfo.segment || 'stable';
  
  const diagnosisBySegment: Record<string, { type: string; description: string }> = {
    loan: {
      type: '여신 활용형',
      description: '사업 확장과 성장을 위해 외부 자금을 적극적으로 활용하는 유형입니다. 다양한 대출 상품과 한도 관리가 중요합니다.'
    },
    investment: {
      type: '투자 적극형',
      description: '여유 자금을 활용한 투자 수익 창출에 관심이 높은 유형입니다. 수익률과 리스크 관리가 핵심입니다.'
    },
    stable: {
      type: '안정 선호형',
      description: '안정적인 현금 흐름과 유동성 확보를 중시하는 유형입니다. 예금과 자금관리 효율화가 중요합니다.'
    }
  };

  const solutionsBySegment: Record<string, any[]> = {
    loan: [
      { name: '기업 운영자금 대출', category: 'loan', matchScore: 95, description: '일상적인 사업 운영에 필요한 자금을 신속하게 지원' },
      { name: '시설자금 대출', category: 'loan', matchScore: 88, description: '설비 투자 및 시설 확충을 위한 중장기 대출' },
      { name: '기업 신용대출', category: 'loan', matchScore: 82, description: '담보 없이 신용으로 이용 가능한 대출' },
      { name: '자금관리 서비스', category: 'treasury', matchScore: 75, description: '입출금 자동화 및 자금 흐름 최적화' },
    ],
    investment: [
      { name: '기업 MMF', category: 'investment', matchScore: 92, description: '여유 자금의 안정적 운용과 즉시 환매 가능' },
      { name: '기업 신탁상품', category: 'investment', matchScore: 88, description: '맞춤형 자산 운용으로 수익 극대화' },
      { name: '정기예금', category: 'deposit', matchScore: 80, description: '확정 금리로 안정적인 이자 수익 확보' },
      { name: 'CMS 서비스', category: 'treasury', matchScore: 72, description: '자금 수납 및 지급의 효율적 관리' },
    ],
    stable: [
      { name: '기업 정기예금', category: 'deposit', matchScore: 95, description: '안정적인 금리로 자금을 안전하게 운용' },
      { name: '기업 보통예금', category: 'deposit', matchScore: 90, description: '자유로운 입출금과 함께 기본 이자 제공' },
      { name: 'CMS 자동이체', category: 'treasury', matchScore: 85, description: '급여, 세금 등 정기 지출의 자동 관리' },
      { name: '기업 인터넷뱅킹', category: 'treasury', matchScore: 78, description: '24시간 편리한 자금 관리 및 조회' },
    ],
  };

  const diagnosis = diagnosisBySegment[segment] || diagnosisBySegment.stable;
  const solutions = solutionsBySegment[segment] || solutionsBySegment.stable;

  return {
    diagnosis: {
      type: diagnosis.type,
      description: diagnosis.description,
    },
    solutions,
    rationale: `귀사의 금융 성향 분석 결과, ${diagnosis.type}으로 진단되었습니다. 동일 업종 및 지역의 유사 기업들이 주로 활용하는 금융 솔루션을 기반으로 맞춤형 추천을 제공합니다.`,
    similarCompanyStats: {
      totalCompanies: 1247,
      sameSegmentRatio: 34,
    },
  };
}
