// deno: true
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// ============================================================
// ✅ CORS
// ============================================================
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// ============================================================
// ✅ Storage Public CSV URL (UTF-8 CSV)
// ============================================================
const CSV_URL = Deno.env.get("CSV_URL") ?? "";

// ============================================================
// 📊 금융 컬럼 정의 (CSV 컬럼명 기반)
// ============================================================
const FINANCIAL_COLUMNS = [
  "요구불예금잔액",
  "거치식예금잔액",
  "적립식예금잔액",
  "수익증권잔액",
  "신탁잔액",
  "퇴직연금잔액",
  "여신한도금액",
  "여신_운전자금대출잔액",
  "여신_시설자금대출잔액",
  "외환_수출실적금액",
  "외환_수입실적금액",
  "신용카드사용금액",
  "체크카드사용금액",
] as const;

type FinancialColumn = typeof FINANCIAL_COLUMNS[number];

const COLUMN_CATEGORY: Record<FinancialColumn, string> = {
  "요구불예금잔액": "deposit",
  "거치식예금잔액": "deposit",
  "적립식예금잔액": "deposit",
  "수익증권잔액": "investment",
  "신탁잔액": "investment",
  "퇴직연금잔액": "investment",
  "여신한도금액": "loan",
  "여신_운전자금대출잔액": "loan",
  "여신_시설자금대출잔액": "loan",
  "외환_수출실적금액": "forex",
  "외환_수입실적금액": "forex",
  "신용카드사용금액": "card",
  "체크카드사용금액": "card",
};

const COLUMN_SOLUTION_NAME: Record<FinancialColumn, string> = {
  "요구불예금잔액": "요구불예금",
  "거치식예금잔액": "거치식예금",
  "적립식예금잔액": "적립식예금",
  "수익증권잔액": "수익증권",
  "신탁잔액": "신탁",
  "퇴직연금잔액": "퇴직연금",
  "여신한도금액": "여신한도",
  "여신_운전자금대출잔액": "운전자금대출",
  "여신_시설자금대출잔액": "시설자금대출",
  "외환_수출실적금액": "외환(수출)",
  "외환_수입실적금액": "외환(수입)",
  "신용카드사용금액": "신용카드",
  "체크카드사용금액": "체크카드",
};

const CATEGORY_LABELS: Record<string, string> = {
  deposit: "예금",
  investment: "투자",
  loan: "여신",
  forex: "외환",
  card: "카드",
};

const SEGMENT_INFO = {
  stable: {
    type: "안정형",
    description:
      "안정적인 현금 흐름과 유동성 확보를 중시하는 유형입니다. 예금 중심의 자금관리를 선호하며, 안정성과 예측 가능성을 우선합니다.",
  },
  loan: {
    type: "여신 확장형",
    description:
      "사업 확장과 성장을 위해 외부 자금을 적극적으로 활용하는 유형입니다. 대출과 여신 한도를 전략적으로 사용하여 사업 기회를 확대합니다.",
  },
  investment: {
    type: "투자 활용형",
    description:
      "여유 자금을 활용한 투자 수익 창출에 관심이 높은 유형입니다. 수익증권, 신탁, 퇴직연금 등 투자 상품을 적극 활용합니다.",
  },
};

const SEGMENT_MAP: Record<string, string> = {
  "안정형": "stable",
  "여신 확장형": "loan",
  "투자 활용형": "investment",
};

// ============================================================
// 📁 CSV 데이터 파싱 (UTF-8)
// ============================================================
interface CompanyRecord {
  업종_대분류: string;
  업종_중분류: string;
  기업소재_시도: string;
  기업소재_시군구: string;
  cluster: string;
  [key: string]: string | number;
}

type SegmentKey = "stable" | "loan" | "investment";

interface CompanyInfoInput {
  industry?: { major: string; minor: string };
  region?: { city: string; district: string };
  segment: SegmentKey;
  surveyAnswers?: Record<number, string>;
}

// 캐시: CSV 레코드
let cachedData: CompanyRecord[] | null = null;

// 캐시: MF 모델
let cachedMFModel: MFModel | null = null;
let cachedMFModelDataSize: number | null = null;

async function loadCSVData(): Promise<CompanyRecord[]> {
  if (cachedData) return cachedData;

  if (!CSV_URL) {
    console.error(
      "CSV_URL 환경변수가 비어있습니다. (예: https://.../storage/v1/object/public/.../data.csv)",
    );
    return [];
  }

  try {
    const res = await fetch(CSV_URL, { method: "GET" });
    if (!res.ok) {
      console.error("CSV fetch 실패:", res.status, await res.text());
      return [];
    }

    const bytes = new Uint8Array(await res.arrayBuffer());
    const csvText = new TextDecoder("utf-8").decode(bytes);

    const lines = csvText
      .replaceAll("\r\n", "\n")
      .replaceAll("\r", "\n")
      .split("\n")
      .filter((line) => line.trim().length > 0);

    if (lines.length === 0) return [];

    const headers = parseCSVLine(lines[0]).map((h) => h.trim());
    const records: CompanyRecord[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length < headers.length) continue;

      const record: CompanyRecord = {
        업종_대분류: "",
        업종_중분류: "",
        기업소재_시도: "",
        기업소재_시군구: "",
        cluster: "",
      };

      headers.forEach((header, idx) => {
        const value = (values[idx] ?? "").trim();

        if (FINANCIAL_COLUMNS.includes(header as FinancialColumn)) {
          const n = parseFloat(value.replaceAll(",", ""));
          record[header] = Number.isFinite(n) ? n : 0;
        } else {
          record[header] = value;
        }
      });

      records.push(record);
    }

    cachedData = records;
    console.log(`CSV 로드 완료(fetch, UTF-8): ${records.length}개 레코드`);
    return records;
  } catch (error) {
    console.error("CSV 로드 실패(fetch):", error);
    return [];
  }
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

// ============================================================
// ✅ 세그먼트 카운트 (CSV 기반)
// ============================================================
function getSegmentKey(cluster: unknown): SegmentKey | null {
  const c = String(cluster ?? "").trim();
  const mapped = SEGMENT_MAP[c] ?? c;
  if (mapped === "stable" || mapped === "loan" || mapped === "investment") return mapped;
  return null;
}

function computeSegmentCounts(data: CompanyRecord[]) {
  const counts: Record<SegmentKey, number> = { stable: 0, loan: 0, investment: 0 };
  let unknown = 0;

  for (const r of data) {
    const seg = getSegmentKey(r.cluster);
    if (!seg) {
      unknown += 1;
      continue;
    }
    counts[seg] += 1;
  }

  return { counts, unknown };
}

// ============================================================
// 🧮 Matrix Factorization (SGD 기반)
// ============================================================
interface MFModel {
  segmentFactors: Record<string, number[]>;
  columnFactors: Record<string, number[]>;
}

function calculateUsageRates(
  data: CompanyRecord[],
  segment: string,
): Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }> {
  const segmentData = data.filter((r) =>
    SEGMENT_MAP[String(r.cluster)] === segment || String(r.cluster) === segment
  );
  const totalCount = segmentData.length;

  if (totalCount === 0) {
    return FINANCIAL_COLUMNS.reduce((acc, col) => {
      acc[col] = { usageRate: 0.5, avgValue: 0, count: 0 };
      return acc;
    }, {} as Record<
      FinancialColumn,
      { usageRate: number; avgValue: number; count: number }
    >);
  }

  const result = {} as Record<
    FinancialColumn,
    { usageRate: number; avgValue: number; count: number }
  >;

  for (const column of FINANCIAL_COLUMNS) {
    const usedRecords = segmentData.filter((r) => {
      const val = r[column];
      return typeof val === "number" && val > 0;
    });

    const usedCount = usedRecords.length;
    const totalValue = usedRecords.reduce(
      (sum, r) => sum + (typeof r[column] === "number" ? (r[column] as number) : 0),
      0,
    );

    result[column] = {
      usageRate: usedCount / totalCount,
      avgValue: usedCount > 0 ? totalValue / usedCount : 0,
      count: usedCount,
    };
  }

  return result;
}

function trainMFModel(
  data: CompanyRecord[],
  k = 5,
  iterations = 150,
  lr = 0.05,
  reg = 0.01,
): MFModel {
  console.log(`MF 학습 시작: k=${k}, iter=${iterations}, lr=${lr}, reg=${reg}`);

  const segments: SegmentKey[] = ["stable", "loan", "investment"];

  const segmentFactors: Record<string, number[]> = {};
  const columnFactors: Record<string, number[]> = {};

  for (const seg of segments) {
    segmentFactors[seg] = Array.from({ length: k }, () => Math.random() * 0.1);
  }
  for (const col of FINANCIAL_COLUMNS) {
    columnFactors[col] = Array.from({ length: k }, () => Math.random() * 0.1);
  }

  const usageMatrix: Record<string, Record<FinancialColumn, number>> = {};
  for (const seg of segments) {
    const rates = calculateUsageRates(data, seg);
    usageMatrix[seg] = {} as Record<FinancialColumn, number>;
    for (const col of FINANCIAL_COLUMNS) {
      usageMatrix[seg][col] = 1 - rates[col].usageRate; // 미사용 비율
    }
  }

  for (let iter = 0; iter < iterations; iter++) {
    if (iter % 30 === 0) console.log(`MF 학습 진행: ${iter}/${iterations}`);

    for (const seg of segments) {
      for (const col of FINANCIAL_COLUMNS) {
        const actual = usageMatrix[seg][col];

        let predicted = 0;
        for (let i = 0; i < k; i++) {
          predicted += segmentFactors[seg][i] * columnFactors[col][i];
        }

        const error = actual - predicted;

        for (let i = 0; i < k; i++) {
          const segGrad = error * columnFactors[col][i] - reg * segmentFactors[seg][i];
          const colGrad = error * segmentFactors[seg][i] - reg * columnFactors[col][i];

          segmentFactors[seg][i] += lr * segGrad;
          columnFactors[col][i] += lr * colGrad;
        }
      }
    }
  }

  console.log("MF 학습 완료");
  return { segmentFactors, columnFactors };
}

function getOrTrainMFModel(data: CompanyRecord[]): MFModel {
  if (cachedMFModel && cachedMFModelDataSize === data.length) return cachedMFModel;
  const model = trainMFModel(data, 5, 150, 0.05, 0.01);
  cachedMFModel = model;
  cachedMFModelDataSize = data.length;
  return model;
}

function predictScores(model: MFModel, segment: string): Record<FinancialColumn, number> {
  const scores = {} as Record<FinancialColumn, number>;
  const segVec = model.segmentFactors[segment] || model.segmentFactors["stable"];

  for (const col of FINANCIAL_COLUMNS) {
    const colVec = model.columnFactors[col];
    let score = 0;
    for (let i = 0; i < segVec.length; i++) {
      score += segVec[i] * colVec[i];
    }

    scores[col] = Math.min(100, Math.max(60, Math.round(score * 100 + 50)));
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
  topN = 5,
): { solutions: RecommendedSolution[]; usageStats: Record<FinancialColumn, number> } {
  let scores: Record<FinancialColumn, number>;
  let usageStats: Record<FinancialColumn, number>;

  if (data.length > 0) {
    console.log("MF 모델 사용 (data>0)");
    const model = getOrTrainMFModel(data);
    scores = predictScores(model, segment);

    const usageRates = calculateUsageRates(data, segment);
    usageStats = {} as Record<FinancialColumn, number>;
    for (const col of FINANCIAL_COLUMNS) {
      usageStats[col] = Math.round(usageRates[col].usageRate * 100);
    }
  } else {
    console.log("휴리스틱 사용 (data==0)");
    scores = getHeuristicScores(segment);
    usageStats = FINANCIAL_COLUMNS.reduce((acc, col) => {
      acc[col] = 50;
      return acc;
    }, {} as Record<FinancialColumn, number>);
  }

  const sortedColumns = FINANCIAL_COLUMNS
    .map((col) => ({ column: col, score: scores[col] }))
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
      category,
      name: COLUMN_SOLUTION_NAME[col],
      description:
        `해당 세그먼트 기업 중 ${100 - usageRate}%가 미활용 중인 영역입니다. ${categoryLabel} 영역에서 새로운 활용 기회가 있습니다.`,
      matchScore: item.score,
    };
  });

  return { solutions, usageStats };
}

function getHeuristicScores(segment: string): Record<FinancialColumn, number> {
  const baseScores: Record<string, Record<FinancialColumn, number>> = {
    stable: {
      "요구불예금잔액": 40,
      "거치식예금잔액": 55,
      "적립식예금잔액": 60,
      "수익증권잔액": 75,
      "신탁잔액": 80,
      "퇴직연금잔액": 70,
      "여신한도금액": 85,
      "여신_운전자금대출잔액": 80,
      "여신_시설자금대출잔액": 90,
      "외환_수출실적금액": 95,
      "외환_수입실적금액": 95,
      "신용카드사용금액": 50,
      "체크카드사용금액": 45,
    },
    loan: {
      "요구불예금잔액": 50,
      "거치식예금잔액": 70,
      "적립식예금잔액": 75,
      "수익증권잔액": 80,
      "신탁잔액": 85,
      "퇴직연금잔액": 75,
      "여신한도금액": 40,
      "여신_운전자금대출잔액": 45,
      "여신_시설자금대출잔액": 50,
      "외환_수출실적금액": 70,
      "외환_수입실적금액": 70,
      "신용카드사용금액": 55,
      "체크카드사용금액": 60,
    },
    investment: {
      "요구불예금잔액": 60,
      "거치식예금잔액": 50,
      "적립식예금잔액": 55,
      "수익증권잔액": 45,
      "신탁잔액": 50,
      "퇴직연금잔액": 45,
      "여신한도금액": 75,
      "여신_운전자금대출잔액": 80,
      "여신_시설자금대출잔액": 85,
      "외환_수출실적금액": 70,
      "외환_수입실적금액": 65,
      "신용카드사용금액": 60,
      "체크카드사용금액": 55,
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
  totalCompanies: number,
): string {
  const segmentInfo =
    SEGMENT_INFO[segment as keyof typeof SEGMENT_INFO] || SEGMENT_INFO.stable;

  const topSolution = solutions[0];
  const usageRate = usageStats[topSolution.column] ?? 50;

  const categoryLabels = [
    ...new Set(solutions.slice(0, 3).map((s) => CATEGORY_LABELS[s.category])),
  ];

  return `입력하신 설문 결과, 귀사는 ${segmentInfo.type}으로 분류되었습니다.\n\n` +
    `동일 세그먼트의 기존 기업 ${totalCompanies.toLocaleString()}개사를 분석한 결과, ` +
    `${topSolution.name} 영역의 활용률이 ${usageRate}%로 상대적으로 낮습니다.\n\n` +
    `${categoryLabels.join(", ")} 영역에서 새로운 금융 활용 기회를 발견할 수 있습니다.`;
}

// ============================================================
// 🚀 메인 분석 함수
// ============================================================
export async function analyzeFinance(companyInfo: CompanyInfoInput) {
  const segment = companyInfo.segment;

  console.log("=== 분석 시작 ===");
  console.log("세그먼트:", segment);

  const data = await loadCSVData();
  console.log(`로드된 데이터: ${data.length}개 레코드`);

  const { counts: segmentCounts, unknown: unknownClusters } = computeSegmentCounts(data);
  const segmentCount = segmentCounts[segment] ?? 0;
  const totalCompanies = segmentCount > 0 ? segmentCount : data.length;

  const { solutions, usageStats } = generateRecommendations(segment, data, 5);

  const diagnosis =
    SEGMENT_INFO[segment as keyof typeof SEGMENT_INFO] || SEGMENT_INFO.stable;

  const rationale = generateRationale(segment, solutions, usageStats, totalCompanies);

  return {
    diagnosis: {
      type: diagnosis.type,
      description: diagnosis.description,
    },
    solutions: solutions.map((s) => ({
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
      segmentCount,
      commonPattern: `${diagnosis.type} 기업들의 금융 이용 패턴`,
      segmentCounts,
      unknownClusters,
    },
    usageStats,
    debug: {
      csvUrlUsed: CSV_URL ? true : false,
      dataLength: data.length,
      modelCached: cachedMFModel ? true : false,
    },
  };
}

// ============================================================
// 🌐 HTTP 서버
// ============================================================
serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json().catch(() => ({}));

    // ✅ 새 방식: companyInfo를 받으면 그걸 우선 사용
    const companyInfo = body?.companyInfo as CompanyInfoInput | undefined;

    // ✅ 구버전 호환: answers만 보내는 경우도 지원
    const answers = body?.answers as Record<string, any> | undefined;

    console.log("=== 분석 요청 수신 ===");
    console.log("body keys:", Object.keys(body ?? {}));

    if (!companyInfo && !answers) {
      return new Response(JSON.stringify({ error: "companyInfo or answers is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let resolvedCompanyInfo: CompanyInfoInput;

    if (companyInfo?.segment) {
      resolvedCompanyInfo = companyInfo;
    } else {
      // answers 기반 fallback (옛 방식)
      if (!answers) {
        return new Response(JSON.stringify({ error: "answers is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ⚠️ 여기서는 investment를 만들 수 없으니, 최소한 형태만 유지
      // (프론트에서 companyInfo를 보내도록 바꾸면 investment도 정상 처리됨)
      resolvedCompanyInfo = {
        segment: answers.q5 === "Y" ? "stable" : "loan",
        industry: { major: answers.q1 ?? "", minor: answers.q2 ?? "" },
        region: { city: answers.q3 ?? "", district: answers.q4 ?? "" },
      };
    }

    // segment 유효성 확인
    if (
      resolvedCompanyInfo.segment !== "stable" &&
      resolvedCompanyInfo.segment !== "loan" &&
      resolvedCompanyInfo.segment !== "investment"
    ) {
      return new Response(JSON.stringify({ error: "Invalid segment" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("resolvedCompanyInfo:", JSON.stringify(resolvedCompanyInfo, null, 2));

    const result = await analyzeFinance(resolvedCompanyInfo);

    console.log("=== 분석 결과 ===");
    console.log("진단 유형:", result.diagnosis.type);
    console.log("추천 솔루션:", result.solutions.map((s: any) => s.name).join(", "));

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({
        error: errorMessage,
        details: "Failed to analyze finance data",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
