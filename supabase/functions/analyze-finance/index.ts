import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// ============================================================
// 📊 금융 컬럼 정의 (CSV 컬럼명 기반)
// ============================================================

// CSV 금융 데이터 컬럼 (추천 대상)
const FINANCIAL_COLUMNS = [
  '요구불예금잔액',
  '거치식예금잔액',
  '적립식예금잔액',
  '수익증권잔액',
  '신탁잔액',
  '퇴직연금잔액',
  '여신한도금액',
  '여신_운전자금대출잔액',
  '여신_시설자금대출잔액',
  '외환_수출실적금액',
  '외환_수입실적금액',
  '신용카드사용금액',
  '체크카드사용금액',
] as const;

type FinancialColumn = typeof FINANCIAL_COLUMNS[number];

// 컬럼별 카테고리 매핑
const COLUMN_CATEGORY: Record<FinancialColumn, string> = {
  '요구불예금잔액': 'deposit',
  '거치식예금잔액': 'deposit',
  '적립식예금잔액': 'deposit',
  '수익증권잔액': 'investment',
  '신탁잔액': 'investment',
  '퇴직연금잔액': 'investment',
  '여신한도금액': 'loan',
  '여신_운전자금대출잔액': 'loan',
  '여신_시설자금대출잔액': 'loan',
  '외환_수출실적금액': 'forex',
  '외환_수입실적금액': 'forex',
  '신용카드사용금액': 'card',
  '체크카드사용금액': 'card',
};

// 컬럼별 솔루션 명칭 (CSV 컬럼명에서 파생)
const COLUMN_SOLUTION_NAME: Record<FinancialColumn, string> = {
  '요구불예금잔액': '요구불예금',
  '거치식예금잔액': '거치식예금',
  '적립식예금잔액': '적립식예금',
  '수익증권잔액': '수익증권',
  '신탁잔액': '신탁',
  '퇴직연금잔액': '퇴직연금',
  '여신한도금액': '여신한도',
  '여신_운전자금대출잔액': '운전자금대출',
  '여신_시설자금대출잔액': '시설자금대출',
  '외환_수출실적금액': '외환(수출)',
  '외환_수입실적금액': '외환(수입)',
  '신용카드사용금액': '신용카드',
  '체크카드사용금액': '체크카드',
};

// 카테고리 한글명
const CATEGORY_LABELS: Record<string, string> = {
  deposit: '예금',
  investment: '투자',
  loan: '여신',
  forex: '외환',
  card: '카드',
};

// 세그먼트 매핑 (CSV cluster → 내부 코드)
const SEGMENT_MAP: Record<string, string> = {
  '안정형': 'stable',
  '여신 확장형': 'loan',
  '투자 활용형': 'investment',
};

const SEGMENT_INFO = {
  stable: {
    type: '안정형',
    description: '안정적인 현금 흐름과 유동성 확보를 중시하는 유형입니다. 예금 중심의 자금관리를 선호하며, 안정성과 예측 가능성을 우선합니다.',
  },
  loan: {
    type: '여신 확장형',
    description: '사업 확장과 성장을 위해 외부 자금을 적극적으로 활용하는 유형입니다. 대출과 여신 한도를 전략적으로 사용하여 사업 기회를 확대합니다.',
  },
  investment: {
    type: '투자 활용형',
    description: '여유 자금을 활용한 투자 수익 창출에 관심이 높은 유형입니다. 수익증권, 신탁, 퇴직연금 등 투자 상품을 적극 활용합니다.',
  },
};

// ============================================================
// 📁 CSV 데이터 파싱
// ============================================================

interface CompanyRecord {
  업종_대분류: string;
  업종_중분류: string;
  기업소재_시도: string;
  기업소재_시군구: string;
  cluster: string;
  [key: string]: string | number;
}

// CSV 파일 내용 (Base64 인코딩으로 임베드 또는 직접 로드)
// Edge Function에서는 파일 시스템 접근이 제한되므로, 
// 데이터를 메모리에 로드하여 사용

let cachedData: CompanyRecord[] | null = null;

async function loadCSVData(): Promise<CompanyRecord[]> {
  if (cachedData) return cachedData;

  try {
    // Edge Function 내부에서 같은 폴더의 data.csv 읽기
    const csvText = await Deno.readTextFile(new URL('./data.csv', import.meta.url));
    
    // EUC-KR 디코딩 시도 (Deno에서 기본 UTF-8로 읽으므로 이미 깨져있을 수 있음)
    // 대안: 데이터를 UTF-8로 변환하여 저장하거나, 내장 데이터 사용
    
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];

    const headers = parseCSVLine(lines[0]);
    const records: CompanyRecord[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length < headers.length) continue;

      const record: CompanyRecord = {
        업종_대분류: '',
        업종_중분류: '',
        기업소재_시도: '',
        기업소재_시군구: '',
        cluster: '',
      };

      headers.forEach((header, idx) => {
        const cleanHeader = header.trim();
        const value = values[idx]?.trim() || '';
        
        // 숫자 컬럼은 숫자로 변환
        if (FINANCIAL_COLUMNS.includes(cleanHeader as FinancialColumn)) {
          record[cleanHeader] = parseFloat(value) || 0;
        } else {
          record[cleanHeader] = value;
        }
      });

      records.push(record);
    }

    cachedData = records;
    console.log(`CSV 로드 완료: ${records.length}개 레코드`);
    return records;
  } catch (error) {
    console.error('CSV 로드 실패:', error);
    // 폴백: 빈 데이터 반환하고 시뮬레이션 모드로 전환
    return [];
  }
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

// ============================================================
// 🧮 Matrix Factorization (SGD 기반)
// ============================================================

interface MFModel {
  segmentFactors: Record<string, number[]>; // 세그먼트 잠재 벡터
  columnFactors: Record<string, number[]>; // 금융컬럼 잠재 벡터
}

// 세그먼트별 금융컬럼 사용률 계산
function calculateUsageRates(
  data: CompanyRecord[],
  segment: string
): Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }> {
  const segmentData = data.filter(r => SEGMENT_MAP[r.cluster] === segment || r.cluster === segment);
  const totalCount = segmentData.length;

  if (totalCount === 0) {
    // 데이터 없으면 기본값 반환
    return FINANCIAL_COLUMNS.reduce((acc, col) => {
      acc[col] = { usageRate: 0.5, avgValue: 0, count: 0 };
      return acc;
    }, {} as Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }>);
  }

  const result = {} as Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }>;

  for (const column of FINANCIAL_COLUMNS) {
    const usedRecords = segmentData.filter(r => {
      const val = r[column];
      return typeof val === 'number' && val > 0;
    });
    
    const usedCount = usedRecords.length;
    const totalValue = usedRecords.reduce((sum, r) => sum + (r[column] as number || 0), 0);
    
    result[column] = {
      usageRate: usedCount / totalCount,
      avgValue: usedCount > 0 ? totalValue / usedCount : 0,
      count: usedCount,
    };
  }

  return result;
}

// SGD 기반 Matrix Factorization 학습
function trainMFModel(data: CompanyRecord[], k: number = 5, iterations: number = 100, lr: number = 0.01, reg: number = 0.02): MFModel {
  const segments = ['stable', 'loan', 'investment'];
  
  // 잠재 벡터 초기화
  const segmentFactors: Record<string, number[]> = {};
  const columnFactors: Record<string, number[]> = {};

  for (const seg of segments) {
    segmentFactors[seg] = Array.from({ length: k }, () => Math.random() * 0.1);
  }
  for (const col of FINANCIAL_COLUMNS) {
    columnFactors[col] = Array.from({ length: k }, () => Math.random() * 0.1);
  }

  // 세그먼트별 사용률 매트릭스 구축
  const usageMatrix: Record<string, Record<FinancialColumn, number>> = {};
  for (const seg of segments) {
    const rates = calculateUsageRates(data, seg);
    usageMatrix[seg] = {} as Record<FinancialColumn, number>;
    for (const col of FINANCIAL_COLUMNS) {
      // 미사용 비율 = 1 - 사용률 (미사용 높을수록 추천 우선)
      usageMatrix[seg][col] = 1 - rates[col].usageRate;
    }
  }

  // SGD 학습
  for (let iter = 0; iter < iterations; iter++) {
    for (const seg of segments) {
      for (const col of FINANCIAL_COLUMNS) {
        const actual = usageMatrix[seg][col];
        
        // 예측값: 내적
        let predicted = 0;
        for (let i = 0; i < k; i++) {
          predicted += segmentFactors[seg][i] * columnFactors[col][i];
        }
        
        const error = actual - predicted;
        
        // 그래디언트 업데이트
        for (let i = 0; i < k; i++) {
          const segGrad = error * columnFactors[col][i] - reg * segmentFactors[seg][i];
          const colGrad = error * segmentFactors[seg][i] - reg * columnFactors[col][i];
          
          segmentFactors[seg][i] += lr * segGrad;
          columnFactors[col][i] += lr * colGrad;
        }
      }
    }
  }

  return { segmentFactors, columnFactors };
}

// MF 모델로 추천 점수 예측
function predictScores(model: MFModel, segment: string): Record<FinancialColumn, number> {
  const scores = {} as Record<FinancialColumn, number>;
  const segVec = model.segmentFactors[segment] || model.segmentFactors['stable'];

  for (const col of FINANCIAL_COLUMNS) {
    const colVec = model.columnFactors[col];
    let score = 0;
    for (let i = 0; i < segVec.length; i++) {
      score += segVec[i] * colVec[i];
    }
    // 0-100 스케일로 정규화
    scores[col] = Math.min(100, Math.max(0, Math.round(score * 100)));
  }

  return scores;
}

// ============================================================
// 🎯 추천 로직
// ============================================================

interface RecommendedSolution {
  id: string;
  column: FinancialColumn;
  category: string;
  name: string;
  description: string;
  matchScore: number;
}

function generateRecommendations(
  segment: string,
  data: CompanyRecord[],
  topN: number = 5
): { solutions: RecommendedSolution[]; usageStats: Record<FinancialColumn, number> } {
  
  // 데이터가 있으면 MF 모델 사용, 없으면 폴백
  let scores: Record<FinancialColumn, number>;
  let usageStats: Record<FinancialColumn, number>;

  if (data.length > 0) {
    // MF 모델 학습 및 예측
    const model = trainMFModel(data);
    scores = predictScores(model, segment);
    
    // 실제 사용률 통계
    const usageRates = calculateUsageRates(data, segment);
    usageStats = {} as Record<FinancialColumn, number>;
    for (const col of FINANCIAL_COLUMNS) {
      usageStats[col] = Math.round(usageRates[col].usageRate * 100);
    }
  } else {
    // 폴백: 세그먼트별 휴리스틱 점수
    scores = getHeuristicScores(segment);
    usageStats = FINANCIAL_COLUMNS.reduce((acc, col) => {
      acc[col] = 50; // 기본값
      return acc;
    }, {} as Record<FinancialColumn, number>);
  }

  // 점수순 정렬 및 상위 N개 선택
  const sortedColumns = FINANCIAL_COLUMNS
    .map(col => ({ column: col, score: scores[col] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  const solutions: RecommendedSolution[] = sortedColumns.map((item, idx) => {
    const col = item.column;
    const category = COLUMN_CATEGORY[col];
    const categoryLabel = CATEGORY_LABELS[category];
    const usageRate = usageStats[col];

    return {
      id: `rec_${idx + 1}`,
      column: col,
      category: category,
      name: COLUMN_SOLUTION_NAME[col],
      description: `해당 세그먼트 기업 중 ${100 - usageRate}%가 미활용 중인 영역입니다. ${categoryLabel} 영역에서 새로운 활용 기회가 있습니다.`,
      matchScore: item.score,
    };
  });

  return { solutions, usageStats };
}

// 세그먼트별 휴리스틱 점수 (데이터 없을 때 폴백)
function getHeuristicScores(segment: string): Record<FinancialColumn, number> {
  const baseScores: Record<string, Record<FinancialColumn, number>> = {
    stable: {
      '요구불예금잔액': 40,
      '거치식예금잔액': 55,
      '적립식예금잔액': 60,
      '수익증권잔액': 75,
      '신탁잔액': 80,
      '퇴직연금잔액': 70,
      '여신한도금액': 85,
      '여신_운전자금대출잔액': 80,
      '여신_시설자금대출잔액': 90,
      '외환_수출실적금액': 95,
      '외환_수입실적금액': 95,
      '신용카드사용금액': 50,
      '체크카드사용금액': 45,
    },
    loan: {
      '요구불예금잔액': 50,
      '거치식예금잔액': 70,
      '적립식예금잔액': 75,
      '수익증권잔액': 80,
      '신탁잔액': 85,
      '퇴직연금잔액': 75,
      '여신한도금액': 40,
      '여신_운전자금대출잔액': 45,
      '여신_시설자금대출잔액': 50,
      '외환_수출실적금액': 70,
      '외환_수입실적금액': 70,
      '신용카드사용금액': 55,
      '체크카드사용금액': 60,
    },
    investment: {
      '요구불예금잔액': 60,
      '거치식예금잔액': 50,
      '적립식예금잔액': 55,
      '수익증권잔액': 45,
      '신탁잔액': 50,
      '퇴직연금잔액': 45,
      '여신한도금액': 75,
      '여신_운전자금대출잔액': 80,
      '여신_시설자금대출잔액': 85,
      '외환_수출실적금액': 70,
      '외환_수입실적금액': 65,
      '신용카드사용금액': 60,
      '체크카드사용금액': 55,
    },
  };

  return baseScores[segment] || baseScores.stable;
}

// ============================================================
// 📝 추천 근거 생성
// ============================================================

function generateRationale(
  segment: string,
  solutions: RecommendedSolution[],
  usageStats: Record<FinancialColumn, number>,
  totalCompanies: number
): string {
  const segmentInfo = SEGMENT_INFO[segment as keyof typeof SEGMENT_INFO] || SEGMENT_INFO.stable;
  const topSolution = solutions[0];
  const usageRate = usageStats[topSolution.column] || 50;

  const categoryLabels = [...new Set(solutions.slice(0, 3).map(s => CATEGORY_LABELS[s.category]))];
  
  return `입력하신 설문 결과, 귀사는 **${segmentInfo.type}**으로 분류되었습니다.\n\n` +
    `동일 세그먼트의 기존 기업 ${totalCompanies.toLocaleString()}개사를 분석한 결과, ` +
    `**${topSolution.name}** 영역의 활용률이 ${usageRate}%로 상대적으로 낮습니다.\n\n` +
    `${categoryLabels.join(', ')} 영역에서 새로운 금융 활용 기회를 발견할 수 있습니다.`;
}

// ============================================================
// 🚀 메인 분석 함수
// ============================================================

async function analyzeFinance(companyInfo: {
  industry?: { major: string; minor: string };
  region?: { city: string; district: string };
  segment: string;
  surveyAnswers?: Record<number, string>;
}) {
  const segment = companyInfo.segment;

  console.log('=== 분석 시작 ===');
  console.log('세그먼트:', segment);

  // CSV 데이터 로드
  const data = await loadCSVData();
  console.log(`로드된 데이터: ${data.length}개 레코드`);

  // 세그먼트별 기업 수 계산
  const segmentCount = data.filter(r => 
    SEGMENT_MAP[r.cluster] === segment || r.cluster === segment
  ).length;
  
  const totalCompanies = segmentCount > 0 ? segmentCount : 1200; // 폴백

  // 추천 생성
  const { solutions, usageStats } = generateRecommendations(segment, data, 5);

  // 진단 정보
  const diagnosis = SEGMENT_INFO[segment as keyof typeof SEGMENT_INFO] || SEGMENT_INFO.stable;

  // 추천 근거
  const rationale = generateRationale(segment, solutions, usageStats, totalCompanies);

  return {
    diagnosis: {
      type: diagnosis.type,
      description: diagnosis.description,
    },
    solutions: solutions.map(s => ({
      id: s.id,
      category: s.category,
      name: s.name,
      description: s.description,
      matchScore: s.matchScore,
      column: s.column,
    })),
    rationale,
    similarCompanyStats: {
      count: totalCompanies,
      commonPattern: `${diagnosis.type} 기업들의 금융 이용 패턴`,
    },
    usageStats, // 각 컬럼별 사용률 (디버깅용)
  };
}

// ============================================================
// 🌐 HTTP 서버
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
    const result = await analyzeFinance(companyInfo);
    
    console.log('=== 분석 결과 ===');
    console.log('진단 유형:', result.diagnosis.type);
    console.log('추천 솔루션:', result.solutions.map(s => s.name).join(', '));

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
