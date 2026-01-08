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

async function loadCSVData(): Promise<CompanyRecord[]> {
  if (cachedData) return cachedData;

  if (!CSV_URL) {
    console.error("CSV_URL 환경변수가 비어있습니다.");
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
// ✅ 세그먼트 정규화/카운트
// ============================================================
function normalizeCluster(cluster: unknown): string {
  return String(cluster ?? "").trim();
}

function getSegmentKey(cluster: unknown): SegmentKey | null {
  const c = normalizeCluster(cluster);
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
// 📌 세그먼트별 사용 통계
// - usageRate: 사용률(0~1)
// - avgValue: 사용 기업 평균금액
// - count: 사용 기업 수
// ============================================================
function calculateUsageRates(
  data: CompanyRecord[],
  segment: SegmentKey,
): Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }> {
  // cluster 표기 흔들림 대응: getSegmentKey로 통일해서 비교
  const segmentData = data.filter((r) => getSegmentKey(r.cluster) === segment);
  const totalCount = segmentData.length;

  // 세그먼트 표본이 없으면 "0%" 같은 극단 대신 중립값(50%)로 반환 (UX 안전)
  if (totalCount === 0) {
    return FINANCIAL_COLUMNS.reduce((acc, col) => {
      acc[col] = { usageRate: 0.5, avgValue: 0, count: 0 };
      return acc;
    }, {} as Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }>);
  }

  const result = {} as Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }>;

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

// ============================================================
// 🎯 추천 로직 (요구사항 버전)
// - "가장 많이 쓰는 것" Top4 추천
// - 각 상품에 "동일 유형 기업 중 % 사용" 표기
// ============================================================
interface RecommendedSolution {
  id: string;
  column: FinancialColumn;
  category: string;
  name: string;
  description: string;

  // 프론트 호환용: 사용률(0~100)
  matchScore: number;

  // 신규 고객 화면용 필드
  usedPct: number;
  avgValue: number;
  usedCount: number;
}

function generateRecommendationsTopUsed(
  segment: SegmentKey,
  data: CompanyRecord[],
  topN = 4,
): {
  solutions: RecommendedSolution[];
  usageStats: Record<FinancialColumn, number>;
  usageDetail: Record<FinancialColumn, { usageRate: number; avgValue: number; count: number }>;
} {
  const usageDetail = calculateUsageRates(data, segment);

  const usageStats = {} as Record<FinancialColumn, number>;
  for (const col of FINANCIAL_COLUMNS) {
    usageStats[col] = Math.round(usageDetail[col].usageRate * 100);
  }

  // ✅ TopN: 사용률 높은 순
  const topUsed = FINANCIAL_COLUMNS
    .map((col) => ({ col, usedPct: usageStats[col] }))
    .sort((a, b) => b.usedPct - a.usedPct)
    .slice(0, topN);

  const solutions: RecommendedSolution[] = topUsed.map((item, idx) => {
    const col = item.col;
    const category = COLUMN_CATEGORY[col];

    const usedPct = item.usedPct;
    const avgValue = usageDetail[col]?.avgValue ?? 0;
    const usedCount = usageDetail[col]?.count ?? 0;

    return {
      id: `rec_${idx + 1}`,
      column: col,
      category,
      name: COLUMN_SOLUTION_NAME[col],
      description: `동일 유형 기업 중 ${usedPct}%가 사용 중입니다.`,
      matchScore: usedPct,
      usedPct,
      avgValue,
      usedCount,
    };
  });

  return { solutions, usageStats, usageDetail };
}

// ============================================================
// 📝 "추천 근거" 대신 "이용 현황 안내(참고)" 멘트
// ============================================================
function generateRationale(
  segment: SegmentKey,
  totalCompanies: number,
): string {
  const segmentInfo = SEGMENT_INFO[segment] ?? SEGMENT_INFO.stable;

  return `입력하신 설문 결과, 귀사는 ${segmentInfo.type}으로 분류되었습니다.\n\n` +
    `아래 추천은 동일 유형 기업 ${totalCompanies.toLocaleString()}개사의 금융 이용 현황을 기준으로 ` +
    `가장 많이 사용되는 상품 Top 4를 정리한 참고 정보입니다.`;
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

  // 표본(해당 세그먼트)이 있으면 그걸 쓰고, 없으면 전체로 fallback
  const totalCompanies = segmentCount > 0 ? segmentCount : data.length;

  const { solutions, usageStats, usageDetail } = generateRecommendationsTopUsed(segment, data, 4);

  const diagnosis = SEGMENT_INFO[segment] ?? SEGMENT_INFO.stable;
  const rationale = generateRationale(segment, totalCompanies);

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

      // 기존 호환(원하면 프론트에서 안 써도 됨)
      matchScore: s.matchScore,

      // 신규 고객 화면용
      usedPct: s.usedPct,
      avgValue: s.avgValue,
      usedCount: s.usedCount,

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

    // 전체 상품별 사용률(%)
    usageStats,

    // 전체 상품별 상세 통계(사용률/평균/표본)
    usageDetail: Object.fromEntries(
      FINANCIAL_COLUMNS.map((col) => [
        col,
        {
          usedPct: Math.round((usageDetail[col]?.usageRate ?? 0.5) * 100),
          avgValue: usageDetail[col]?.avgValue ?? 0,
          usedCount: usageDetail[col]?.count ?? 0,
        },
      ]),
    ),

    debug: {
      csvUrlUsed: CSV_URL ? true : false,
      dataLength: data.length,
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

      // ⚠️ 구버전은 investment를 만들 수 없음 (프론트에서 companyInfo로 전환 권장)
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
