import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CompanyInfo,
  FinanceAnalysisResult,
  SolutionCategory,
} from "@/types/finance";
import { industries, regions } from "@/data/industries";
import { segmentInfo } from "@/data/surveyQuestions";
import {
  ArrowRight,
  Building2,
  Wallet,
  Globe,
  RefreshCw,
  MessageCircle,
  TrendingUp,
  PiggyBank,
  CreditCard,
  Landmark,
  CheckCircle,
  Users,
  BarChart3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// ======================================================
// ✅ A안: “동일 유형 기업 중 XX%...” 문구를 완전히 대체
// - id 기반 매핑 + name 기반 fallback으로 100% 덮어쓰기
// ======================================================
const SOLUTION_EXPLANATION: Record<string, string> = {
  // ---- 신탁 ----
  "trust-mmt-1": "여유 자금을 활용한 중·장기 자산 운용 상품",
  "invest-2": "여유 자금을 활용한 중·장기 자산 운용 상품",

  // ---- 요구불예금 ----
  "dep-demand-1": "입·출금 및 유동성 관리를 위한 기본 계좌",
  "deposit-1": "입·출금 및 유동성 관리를 위한 기본 계좌",

  // ---- 신용카드 / 체크카드 ----
  "card-credit-1": "운영 비용 결제 등 단기 자금 활용 수단",
  "card-debit-1": "운영 비용 결제 등 단기 자금 활용 수단",

  // ---- 퇴직연금 ----
  "pension-1": "임직원 노후 대비 및 장기 자산 관리 상품",

  // ---- 운전자금대출 ----
  "loan-working-1": "일시적 운영자금 부족을 보완하는 단기 여신",
  "loan-1": "일시적 운영자금 부족을 보완하는 단기 여신",

  // ---- 시설자금대출 ----
  "loan-facility-1": "설비 투자·확장을 위한 중·장기 여신",
  "loan-2": "설비 투자·확장을 위한 중·장기 여신",
};

const getSolutionExplanation = (solution: { id?: string; name: string }) => {
  // 1) id 기반(가장 정확)
  if (solution.id && SOLUTION_EXPLANATION[solution.id]) {
    return SOLUTION_EXPLANATION[solution.id];
  }

  // 2) name 기반 fallback (id가 달라도 잡히게)
  const n = solution.name ?? "";

  // ---- 신탁 ----
  if (n.includes("신탁") || n.includes("MMT") || n.includes("특정금전신탁")) {
    return "여유 자금을 활용한 중·장기 자산 운용 상품";
  }

  // ---- 요구불예금 ----
  if (
    n.includes("요구불") ||
    n.includes("자유입출금") ||
    n.includes("입출금") ||
    n.includes("자유예금") ||
    n.includes("기업자유예금") ||
    n.includes("매일플러스")
  ) {
    return "입·출금 및 유동성 관리를 위한 기본 계좌";
  }

  // ---- 신용카드/체크카드 ----
  if (n.includes("신용카드") || n.includes("체크카드") || n.includes("카드")) {
    return "운영 비용 결제 등 단기 자금 활용 수단";
  }

  // ---- 퇴직연금 ----
  if (n.includes("퇴직연금")) {
    return "임직원 노후 대비 및 장기 자산 관리 상품";
  }

  // ---- 운전자금대출 ----
  if (n.includes("운전자금") || n.includes("통장대출")) {
    return "일시적 운영자금 부족을 보완하는 단기 여신";
  }

  // ---- 시설자금대출 ----
  if (n.includes("시설자금") || n.includes("설비") || n.includes("확장")) {
    return "설비 투자·확장을 위한 중·장기 여신";
  }

  return undefined;
};

interface ResultPageProps {
  companyInfo: CompanyInfo;
  result: FinanceAnalysisResult;
  onRestart: () => void;
}

export const ResultPage = ({ companyInfo, result, onRestart }: ResultPageProps) => {
  // ✅ string -> SolutionCategory로 타입 안전하게
  const getCategoryIcon = (category: SolutionCategory): LucideIcon => {
    switch (category) {
      case "deposit":
        return PiggyBank;
      case "loan":
        return CreditCard;
      case "forex":
        return Globe;
      case "cashManagement":
        return RefreshCw;
      case "investment":
        return TrendingUp;
      case "card":
        return CreditCard;
      default:
        return Wallet;
    }
  };

  // ✅ string -> SolutionCategory로 타입 안전하게
  const getCategoryLabel = (category: SolutionCategory) => {
    switch (category) {
      case "deposit":
        return "예금";
      case "loan":
        return "대출";
      case "forex":
        return "외환";
      case "cashManagement":
        return "자금관리";
      case "investment":
        return "투자";
      case "card":
        return "카드";
      default:
        return "기타";
    }
  };

  const getIndustryLabel = (major: string) =>
    industries.major.find((i) => i.value === major)?.label || major;

  const getRegionLabel = (city: string) =>
    regions.cities.find((c) => c.value === city)?.label || city;

  const segmentLabel = segmentInfo[companyInfo.segment].name;

  // ======================================================
  // ✅ 솔루션 옆에 표시할 “관련 상품” 매핑 (용어 최신 반영)
  // ======================================================
  const PRODUCTS_BY_SOLUTION_ID: Record<string, string[]> = {
    // ---- 대출 ----
    "loan-1": ["기업운전자금대출", "기업통장대출"],
    "loan-working-1": ["기업운전자금대출", "기업통장대출"],

    "loan-2": ["ESG Grow-Up 특별대출", "기업시설자금대출"],
    "loan-facility-1": ["ESG Grow-Up 특별대출", "기업시설자금대출"],

    // ---- 예금 ----
    "deposit-1": ["기업자유예금", "매일플러스기업통장"],
    "dep-demand-1": ["기업자유예금", "매일플러스기업통장"],

    "deposit-2": ["新사업자우대예금(거치식)"],
    "dep-term-1": ["新사업자우대예금(거치식)"],

    "dep-install-1": [
      "新사업자우대적금(정기적립식)",
      "新사업자우대적금(자유적립식)",
    ],

    // ---- 신탁 ----
    "trust-mmt-1": ["MMT(데일리특정금전신탁)"],
    "invest-2": ["MMT(데일리특정금전신탁)"],

    // ---- 카드 ----
    "card-credit-1": ["iM biz DC카드", "iM BIZ + 카드"],
    "card-debit-1": ["그린기업체크카드", "iM biz POINT 카드"],
  };

  const getRelatedProducts = (solution: {
    id?: string;
    name: string;
    category: SolutionCategory;
  }) => {
    // 1) id 기반(가장 정확)
    if (solution.id && PRODUCTS_BY_SOLUTION_ID[solution.id]) {
      return PRODUCTS_BY_SOLUTION_ID[solution.id];
    }

    // 2) name 기반 fallback
    const n = solution.name;

    // ---- 대출 ----
    if (n.includes("운전자금") || n.includes("통장대출")) {
      return ["기업운전자금대출", "기업통장대출"];
    }
    if (n.includes("시설자금") || n.includes("설비")) {
      return ["ESG Grow-Up 특별대출", "기업시설자금대출"];
    }

    // ---- 예금 ----
    if (
      n.includes("요구불예금") ||
      n.includes("요구불") ||
      n.includes("자유입출금") ||
      n.includes("입출금") ||
      n.includes("자유예금") ||
      n.includes("매일플러스")
    ) {
      return ["기업자유예금", "매일플러스기업통장"];
    }
    if (
      n.includes("거치식예금잔액") ||
      n.includes("정기예금") ||
      n.includes("거치식") ||
      n.includes("목돈굴리기")
    ) {
      return ["新사업자우대예금(거치식)"];
    }
    if (
      n.includes("적립식예금잔액") ||
      n.includes("적립") ||
      n.includes("적금") ||
      n.includes("목돈만들기")
    ) {
      return ["新사업자우대적금(정기적립식)", "新사업자우대적금(자유적립식)"];
    }

    // ---- 신탁 ----
    if (
      n.includes("신탁잔액") ||
      n.includes("신탁") ||
      n.includes("MMT") ||
      n.includes("특정금전신탁")
    ) {
      return ["MMT(데일리특정금전신탁)"];
    }

    // ---- 카드 ----
    if (n.includes("신용카드")) {
      return ["iM biz DC카드", "iM BIZ + 카드"];
    }
    if (n.includes("체크카드")) {
      return ["그린기업체크카드", "iM biz POINT 카드"];
    }

    // 카드인데 이름이 애매한 경우 최소 fallback
    if (solution.category === "card") {
      return [
        "iM biz DC카드",
        "iM BIZ + 카드",
        "그린기업체크카드",
        "iM biz POINT 카드",
      ];
    }

    return [];
  };

  // ✅ 칩에 들어갈 텍스트 길면 ... 처리
  const ellipsis = (text: string, max = 12) =>
    text.length > max ? `${text.slice(0, max)}...` : text;

  // ======================================================
  //  추천 솔루션 4개 기반 "추천 근거" 생성
  // ======================================================
//   const buildRationaleFromSolutions = () => {
//     const solutions = (result.solutions ?? []).slice(0, 4);

//     if (solutions.length === 0) {
//       return `추천 솔루션이 없어 추천 근거를 생성할 수 없습니다.`;
//     }

//     const counts = solutions.reduce<Record<string, number>>((acc, s) => {
//       const label = getCategoryLabel(s.category);
//       acc[label] = (acc[label] ?? 0) + 1;
//       return acc;
//     }, {});

//     const categorySummary = Object.entries(counts)
//       .sort((a, b) => b[1] - a[1])
//       .map(([k, v]) => `${k} ${v}개`)
//       .join(", ");

//     const top1 = solutions[0];
//     const avgScore = Math.round(
//       solutions.reduce((sum, s) => sum + (s.matchScore ?? 0), 0) / solutions.length
//     );

//     const topNames = solutions
//       .slice(0, 2)
//       .map((s) => `‘${s.name}’`)
//       .join(", ");

//     const top1Products = getRelatedProducts({
//       id: top1.id,
//       name: top1.name,
//       category: top1.category,
//     });

//     const productText =
//       top1Products.length > 0
//         ? ` (연계 상품 예: ${top1Products
//             .slice(0, 2)
//             .map((p) => `‘${p}’`)
//             .join(", ")})`
//         : "";

//     return `추천 솔루션 4개를 분석한 결과, ${categorySummary} 중심의 금융 니즈가 확인되었습니다.
// 해당 솔루션들의 평균 적합도는 ${avgScore}%이며, 최고 적합도는 ${top1.matchScore}%입니다.
// 특히 ${topNames} 항목이 우선 검토 대상으로 도출되었습니다${productText}.`;
//   };

//   const rationaleText = buildRationaleFromSolutions();

  // ======================================================
  // ✅ 추천 근거: "진단 결과(result.diagnosis.type)" 기준 3문구 고정 출력
  // ======================================================
  const buildRationaleByDiagnosis = () => {
    const t = (result.diagnosis?.type ?? "").trim();

    // 진단명에 들어갈 수 있는 키워드들을 넉넉하게 커버
    const isStable =
      t.includes("안정") || t.includes("안정형") || t.includes("안정 선호");
    const isLoan =
      t.includes("여신") || t.includes("여신 확장") || t.includes("여신 활용");
    const isInvestment =
      t.includes("투자") || t.includes("투자 활용") || t.includes("자산 운용");

    if (isStable) {
      return `안정형으로 분류된 기업의 재무 특성을 고려하여, 기존 현금흐름을 훼손하지 않으면서 단기·중장기 자금 수요에 유연하게 대응 가능한 금융 조합을 추천합니다.`;
    }

    if (isLoan) {
      return `여신 확장형으로 기업의 자금 운용 구조를 고려하여, 단기 운영자금부터 중장기 투자 자금까지 단계적으로 대응 가능한 여신 중심 금융 조합을 제안합니다.`;
    }

    if (isInvestment) {
      return `투자 활용형으로 기업의 자금 구조를 고려하여, 중장기 자산 운용을 중심으로 운영 자금 흐름까지 함께 관리할 수 있는 금융 조합을 제안합니다.`;
    }

    // 혹시 진단명이 예상과 다를 때 안전 fallback (기본은 안정형 톤)
    return `분류된 기업의 재무 특성을 고려하여, 기존 현금흐름을 훼손하지 않으면서
  단기·중장기 자금 수요에 유연하게 대응 가능한 금융 조합을 추천합니다.`;
  };

  // ✅ 추천 근거 최종 텍스트
  const rationaleText = buildRationaleByDiagnosis();

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#01c7a8]/10 text-[#01c7a8] text-sm font-medium mb-4">
            <CheckCircle className="w-4 h-4" />
            분석 완료
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-4">
            금융 니즈 진단 결과
          </h1>
          <p className="text-muted-foreground">
            입력하신 정보를 기반으로 맞춤형 금융 솔루션을 추천드립니다
          </p>
        </div>

        {/* Company Summary */}
        <Card className="p-6 mb-8 shadow-card animate-slide-up">
          <div className="flex flex-wrap gap-4 items-center justify-center">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5">
              <Building2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">
                {getIndustryLabel(companyInfo.industry.major)}
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5">
              <Landmark className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">
                {getRegionLabel(companyInfo.region.city)}
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#01c7a8]/10">
              <BarChart3 className="w-4 h-4 text-[#01c7a8]"/>
              <span className="text-sm font-medium text-foreground">{segmentLabel}</span>
            </div>
          </div>
        </Card>

        {/* Diagnosis Card */}
        <Card
          className="p-8 mb-8 bg-gradient-primary text-primary-foreground shadow-card animate-slide-up"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="flex items-start gap-4">
             <div className="w-16 h-16 rounded-2xl bg-[#01c7a8]/20 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-[#01c7a8]"/>
            </div>
            <div>
              <p className="text-primary-foreground/60 text-sm mb-1">진단 결과</p>
              <h2 className="text-2xl font-bold mb-3">{result.diagnosis.type}</h2>
              <p className="text-primary-foreground/80">
                {result.diagnosis.description}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-primary-foreground/20">
            <div className="flex items-center gap-2 text-primary-foreground/60 text-sm">
              <Users className="w-4 h-4" />
              <span>설문 응답 결과를 바탕으로 분석된 진단입니다</span>
            </div>
          </div>
        </Card>

        {/* Recommended Solutions */}
        <div className="mb-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <h3 className="text-xl font-bold text-foreground mb-6">
            추천 금융 솔루션
          </h3>

          <div className="grid md:grid-cols-2 gap-4">
            {result.solutions.map((solution, index) => {
              const Icon = getCategoryIcon(solution.category);
              const products = getRelatedProducts({
                id: solution.id,
                name: solution.name,
                category: solution.category,
              });

              // ✅ A안 핵심: 설명 문구를 100% 대체
              const explanation =
                getSolutionExplanation({ id: solution.id, name: solution.name }) ??
                solution.description;

              return (
                <Card
                  key={solution.id || index}
                  className="p-6 shadow-card hover:shadow-card-hover transition-all duration-300 animate-scale-in"
                  style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center",
                        solution.matchScore >= 90
                          ? "bg-[#01c7a8]/20 text-[#01c7a8]"
                          : "bg-primary/10 text-primary"
                      )}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="flex-1">
                      {/* category/badge */}
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {getCategoryLabel(solution.category)}
                        </span>

                        {solution.matchScore >= 90 && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-[#01c7a8]/10 text-[#01c7a8] font-medium">
                            추천
                          </span>
                        )}
                      </div>

                      {/* title + chips */}
                      <div className="flex items-center gap-2 mb-2 min-w-0">
                        <h4 className="font-semibold text-foreground flex-1 min-w-0 truncate">
                          {solution.name}
                        </h4>

                        {/* 관련상품이 있을 때만 칩 영역 노출 */}
                        {products.length > 0 && (
                          <div className="flex items-center gap-1 flex-nowrap whitespace-nowrap shrink-0 max-w-[70%] overflow-hidden">
                            {products.slice(0, 2).map((p) => (
                              <span
                                key={p}
                                title={p}
                                className="
                                  inline-flex items-center
                                  px-2 py-0.5
                                  rounded-full
                                  border border-border
                                  bg-background
                                  text-[11px]
                                  text-muted-foreground
                                  shrink-0
                                  max-w-[160px]
                                  overflow-hidden
                                  text-ellipsis
                                  whitespace-nowrap
                                "
                              >
                                {ellipsis(p, 12)}
                              </span>
                            ))}

                            {/* 관련상품이 있을 때는 항상 .. 동그라미도 같이 */}
                            <span
                              className="
                                inline-flex items-center justify-center
                                w-6 h-6
                                rounded-full
                                border border-border
                                bg-muted/60
                                text-[11px]
                                text-muted-foreground
                                shrink-0
                              "
                              title={
                                products.length > 2
                                  ? products.slice(2).join(", ")
                                  : "추가 상품이 있습니다"
                              }
                            >
                              <span className="leading-none translate-y-[-3px]">
                                ...
                              </span>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* ✅ 여기서 “동일 유형 기업…” 문구가 사라지고 고정 문구가 나옴 */}
                      <p className="text-sm text-muted-foreground whitespace-pre-line">
                        {explanation}
                      </p>
                    </div>
                  </div>

                  {/* Match Score Bar */}
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-muted-foreground">이용률</span>
                      <span className="font-medium text-foreground">
                        {solution.matchScore}%
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          solution.matchScore >= 90 ? "bg-[#01c7a8]" : "bg-primary"
                        )}
                        style={{ width: `${solution.matchScore}%` }}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Rationale */}
        <Card
          className="p-6 mb-8 bg-muted/50 border-dashed animate-slide-up"
          style={{ animationDelay: "0.5s" }}
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground mb-1">
                추천 근거
              </p>
              <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                {rationaleText}
              </p>
            </div>
          </div>
        </Card>

        {/* CTA Section */}
        <Card
          className="p-8 text-center shadow-card animate-slide-up"
          style={{ animationDelay: "0.6s" }}
        >
          <h3 className="text-xl font-bold text-foreground mb-3">
            은행 상담을 통해 더 자세한 안내를 받으세요
          </h3>

          <p className="text-muted-foreground mb-6">
            이 결과를 바탕으로 은행 상담을 진행할 수 있습니다.
            <br />
            상담 요청 시, 입력한 정보와 추천 결과가 은행에 전달됩니다.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {/* 은행 상담 신청 */}
            <Button
              size="xl"
              className="
                group sm:w-64
                bg-[#01c7a8]
                text-white
                hover:bg-[#00b39a]
                active:bg-[#01c7a8]
                focus-visible:bg-[#01c7a8]
                focus-visible:ring-0
                disabled:bg-[#01c7a8]/40
                transition-all"
              onClick={() => {
                window.open(
                  "https://www.imbank.co.kr/com_ebz_fpm_sub_main.jsp",
                  "_blank"
                );
              }}
            >
              은행 상담 신청하기
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>

            {/* 다시 진단하기 */}
            <Button
              size="xl"
              className="
                sm:w-64
                bg-[#0b1f52]
                text-white
                hover:bg-[#091843]
              "
              onClick={onRestart}
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              다시 진단하기
            </Button>
          </div>
        </Card>

        {/* Disclaimer */}
        <p className="text-center text-xs text-muted-foreground mt-8">
          본 결과는 설문 응답을 기반으로 한 참고용 분석이며,
          <br />
          실제 금융 상품 이용은 은행 상담을 통해 확정됩니다.
        </p>
      </div>
    </div>
  );
};
