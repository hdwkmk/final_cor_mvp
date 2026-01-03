import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// ============================================================
// 🎯 여기서부터 분석 모델 로직 - 자유롭게 수정 가능
// ============================================================

// 세그먼트별 기본 점수 가중치
const SEGMENT_WEIGHTS = {
  loan: { loan: 1.0, deposit: 0.3, investment: 0.2, treasury: 0.6, forex: 0.4 },
  investment: { loan: 0.3, deposit: 0.5, investment: 1.0, treasury: 0.5, forex: 0.3 },
  stable: { loan: 0.2, deposit: 1.0, investment: 0.3, treasury: 0.7, forex: 0.2 },
};

// 업종별 추가 가중치 (업종 특성 반영)
const INDUSTRY_MODIFIERS: Record<string, Record<string, number>> = {
  manufacturing: { loan: 0.2, forex: 0.3, treasury: 0.1 },
  it: { investment: 0.2, treasury: 0.2 },
  retail: { loan: 0.1, treasury: 0.3 },
  construction: { loan: 0.3, treasury: 0.1 },
  service: { deposit: 0.1, treasury: 0.2 },
  logistics: { loan: 0.2, forex: 0.2 },
  food: { loan: 0.1, treasury: 0.2 },
  healthcare: { investment: 0.2, loan: 0.1 },
};

// 지역별 추가 가중치 (지역 특성 반영)
const REGION_MODIFIERS: Record<string, Record<string, number>> = {
  seoul: { investment: 0.1, treasury: 0.1 },
  busan: { forex: 0.2, loan: 0.1 },
  incheon: { forex: 0.3, logistics: 0.1 },
  gyeonggi: { treasury: 0.1 },
};

// 금융 솔루션 데이터베이스
const SOLUTION_DATABASE = [
  // 대출 상품
  { id: 'loan_operating', name: '기업 운영자금 대출', category: 'loan', baseScore: 80, 
    description: '일상적인 사업 운영에 필요한 자금을 신속하게 지원합니다.',
    tags: ['운영자금', '단기'] },
  { id: 'loan_facility', name: '시설자금 대출', category: 'loan', baseScore: 75,
    description: '설비 투자 및 시설 확충을 위한 중장기 대출 상품입니다.',
    tags: ['설비투자', '중장기'] },
  { id: 'loan_credit', name: '기업 신용대출', category: 'loan', baseScore: 70,
    description: '담보 없이 기업 신용으로 이용 가능한 대출입니다.',
    tags: ['무담보', '신용'] },
  { id: 'loan_trade', name: '무역금융', category: 'loan', baseScore: 65,
    description: '수출입 거래에 필요한 자금을 지원합니다.',
    tags: ['수출입', '무역'] },
  
  // 예금 상품
  { id: 'deposit_term', name: '기업 정기예금', category: 'deposit', baseScore: 85,
    description: '안정적인 금리로 자금을 안전하게 운용합니다.',
    tags: ['안정', '이자'] },
  { id: 'deposit_demand', name: '기업 보통예금', category: 'deposit', baseScore: 80,
    description: '자유로운 입출금과 함께 기본 이자를 제공합니다.',
    tags: ['유동성', '입출금'] },
  { id: 'deposit_notice', name: '기업 통지예금', category: 'deposit', baseScore: 70,
    description: '7일 전 통지로 높은 이자율을 적용받는 예금입니다.',
    tags: ['고금리', '통지'] },
  
  // 투자 상품
  { id: 'invest_mmf', name: '기업 MMF', category: 'investment', baseScore: 85,
    description: '여유 자금의 안정적 운용과 즉시 환매가 가능합니다.',
    tags: ['유동성', '수익'] },
  { id: 'invest_trust', name: '기업 신탁상품', category: 'investment', baseScore: 80,
    description: '맞춤형 자산 운용으로 수익을 극대화합니다.',
    tags: ['맞춤형', '수익'] },
  { id: 'invest_bond', name: '채권형 펀드', category: 'investment', baseScore: 75,
    description: '안정적인 채권 투자로 꾸준한 수익을 추구합니다.',
    tags: ['채권', '안정'] },
  
  // 자금관리 상품
  { id: 'treasury_cms', name: 'CMS 자동이체', category: 'treasury', baseScore: 85,
    description: '급여, 세금 등 정기 지출을 자동으로 관리합니다.',
    tags: ['자동화', '효율'] },
  { id: 'treasury_pool', name: '자금 풀링 서비스', category: 'treasury', baseScore: 80,
    description: '계열사 간 자금을 통합 관리하여 효율성을 높입니다.',
    tags: ['통합관리', '계열사'] },
  { id: 'treasury_internet', name: '기업 인터넷뱅킹', category: 'treasury', baseScore: 90,
    description: '24시간 편리한 자금 관리 및 조회 서비스입니다.',
    tags: ['24시간', '편의'] },
  
  // 외환 상품
  { id: 'forex_exchange', name: '외환 환전 서비스', category: 'forex', baseScore: 80,
    description: '수출입 거래를 위한 환전 및 송금 서비스입니다.',
    tags: ['환전', '송금'] },
  { id: 'forex_hedge', name: '환헤지 상품', category: 'forex', baseScore: 75,
    description: '환율 변동 리스크를 관리하는 헤지 상품입니다.',
    tags: ['헤지', '리스크관리'] },
  { id: 'forex_lc', name: '신용장(L/C) 서비스', category: 'forex', baseScore: 70,
    description: '국제 무역 결제를 위한 신용장 발급 서비스입니다.',
    tags: ['무역', '결제'] },
];

// 세그먼트별 진단 정보
const DIAGNOSIS_INFO = {
  loan: {
    type: '여신 활용형',
    description: '사업 확장과 성장을 위해 외부 자금을 적극적으로 활용하는 유형입니다. 다양한 대출 상품과 한도 관리 전략이 중요하며, 적절한 레버리지를 통해 사업 기회를 극대화할 수 있습니다.',
    icon: 'trending-up',
  },
  investment: {
    type: '투자 적극형',
    description: '여유 자금을 활용한 투자 수익 창출에 관심이 높은 유형입니다. 수익률과 리스크의 균형을 맞추며, 다양한 투자 상품을 통해 자산을 효과적으로 증식할 수 있습니다.',
    icon: 'bar-chart',
  },
  stable: {
    type: '안정 선호형',
    description: '안정적인 현금 흐름과 유동성 확보를 중시하는 유형입니다. 예금과 자금관리 효율화를 통해 재무 건전성을 유지하고, 예측 가능한 자금 운용이 가능합니다.',
    icon: 'shield',
  },
};

// 업종 라벨 매핑
const INDUSTRY_LABELS: Record<string, string> = {
  manufacturing: '제조업', it: 'IT/소프트웨어', retail: '도소매업',
  construction: '건설업', service: '서비스업', logistics: '운수/물류업',
  food: '식품/음료업', healthcare: '의료/바이오',
};

// 지역 라벨 매핑
const REGION_LABELS: Record<string, string> = {
  seoul: '서울특별시', busan: '부산광역시', incheon: '인천광역시',
  daegu: '대구광역시', daejeon: '대전광역시', gwangju: '광주광역시',
  ulsan: '울산광역시', sejong: '세종특별자치시', gyeonggi: '경기도',
  gangwon: '강원특별자치도', chungbuk: '충청북도', chungnam: '충청남도',
  jeonbuk: '전북특별자치도', jeonnam: '전라남도', gyeongbuk: '경상북도',
  gyeongnam: '경상남도', jeju: '제주특별자치도',
};

// 점수 계산 함수
function calculateSolutionScores(
  segment: string,
  majorIndustry: string,
  city: string
): Array<{ solution: typeof SOLUTION_DATABASE[0]; score: number }> {
  const segmentWeight = SEGMENT_WEIGHTS[segment as keyof typeof SEGMENT_WEIGHTS] || SEGMENT_WEIGHTS.stable;
  const industryMod = INDUSTRY_MODIFIERS[majorIndustry] || {};
  const regionMod = REGION_MODIFIERS[city] || {};

  return SOLUTION_DATABASE.map((solution) => {
    // 기본 점수
    let score = solution.baseScore;

    // 세그먼트 가중치 적용
    const categoryWeight = segmentWeight[solution.category as keyof typeof segmentWeight] || 0.5;
    score *= categoryWeight;

    // 업종 보정 적용
    const industryBonus = industryMod[solution.category] || 0;
    score += score * industryBonus;

    // 지역 보정 적용
    const regionBonus = regionMod[solution.category] || 0;
    score += score * regionBonus;

    // 점수 정규화 (0-100)
    score = Math.min(100, Math.max(0, Math.round(score)));

    return { solution, score };
  });
}

// 추천 근거 생성 함수
function generateRationale(
  segment: string,
  majorIndustry: string,
  city: string,
  topSolutions: Array<{ name: string; category: string }>
): string {
  const industryLabel = INDUSTRY_LABELS[majorIndustry] || majorIndustry;
  const regionLabel = REGION_LABELS[city] || city;
  const diagnosisType = DIAGNOSIS_INFO[segment as keyof typeof DIAGNOSIS_INFO]?.type || '안정 선호형';

  const categoryKorean: Record<string, string> = {
    loan: '대출', deposit: '예금', investment: '투자',
    treasury: '자금관리', forex: '외환',
  };

  const mainCategories = [...new Set(topSolutions.slice(0, 3).map(s => categoryKorean[s.category] || s.category))];

  return `입력하신 정보를 분석한 결과, 귀사는 **${diagnosisType}**으로 진단되었습니다.\n\n` +
    `${regionLabel} 소재 ${industryLabel} 기업 중 유사한 금융 성향을 가진 기업들은 ` +
    `**${mainCategories.join(', ')}** 영역의 금융 솔루션을 주로 활용하고 있습니다.\n\n` +
    `특히 **${topSolutions[0]?.name || '운영자금 대출'}**의 활용도가 높으며, ` +
    `이를 통해 효율적인 자금 운용이 가능합니다.`;
}

// 유사 기업 통계 생성 (시뮬레이션)
function generateSimilarCompanyStats(segment: string, majorIndustry: string): { totalCompanies: number; sameSegmentRatio: number } {
  // 실제로는 DB에서 조회하지만, 여기서는 시뮬레이션
  const baseCount = 800 + Math.floor(Math.random() * 600);
  const ratioBySegment: Record<string, number> = {
    loan: 28 + Math.floor(Math.random() * 10),
    investment: 22 + Math.floor(Math.random() * 8),
    stable: 35 + Math.floor(Math.random() * 12),
  };

  return {
    totalCompanies: baseCount,
    sameSegmentRatio: ratioBySegment[segment] || 30,
  };
}

// 메인 분석 함수
function analyzeFinance(companyInfo: {
  majorIndustry: string;
  minorIndustry: string;
  city: string;
  district: string;
  segment: string;
  surveyAnswers: Record<number, string>;
}) {
  const { majorIndustry, city, segment } = companyInfo;

  // 1. 솔루션별 점수 계산
  const scoredSolutions = calculateSolutionScores(segment, majorIndustry, city);

  // 2. 점수순 정렬 및 상위 4개 선택
  const topSolutions = scoredSolutions
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ solution, score }) => ({
      name: solution.name,
      category: solution.category,
      matchScore: score,
      description: solution.description,
    }));

  // 3. 진단 정보 가져오기
  const diagnosis = DIAGNOSIS_INFO[segment as keyof typeof DIAGNOSIS_INFO] || DIAGNOSIS_INFO.stable;

  // 4. 추천 근거 생성
  const rationale = generateRationale(segment, majorIndustry, city, topSolutions);

  // 5. 유사 기업 통계
  const similarCompanyStats = generateSimilarCompanyStats(segment, majorIndustry);

  return {
    diagnosis: {
      type: diagnosis.type,
      description: diagnosis.description,
    },
    solutions: topSolutions,
    rationale,
    similarCompanyStats,
  };
}

// ============================================================
// 🔚 분석 모델 로직 끝
// ============================================================

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { companyInfo } = await req.json();
    
    console.log('=== 분석 요청 수신 ===');
    console.log('기업 정보:', JSON.stringify(companyInfo, null, 2));

    // 분석 실행
    const result = analyzeFinance(companyInfo);
    
    console.log('=== 분석 결과 ===');
    console.log('진단 유형:', result.diagnosis.type);
    console.log('추천 솔루션 수:', result.solutions.length);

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
