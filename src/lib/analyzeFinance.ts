import {
  CompanyInfo,
  FinanceAnalysisResult,
  SolutionRecommendation,
  SolutionCategory,
} from "@/types/finance";
import { segmentInfo, calculateSegment, SegmentType } from "@/data/surveyQuestions";

/** 0~1로 clamp */
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** 설문 기반 "확신도" = 최종 성향 선택 비율 */
const computeConfidence = (
  answers: Record<number, SegmentType>,
  segment: SegmentType
) => {
  const total = Object.keys(answers).length || 5;
  const count = Object.values(answers).filter((t) => t === segment).length;
  return clamp01(count / total); // 0~1
};

/** segment별 category 중요도(가중치) */
const CATEGORY_WEIGHT: Record<SegmentType, Record<SolutionCategory, number>> = {
  loan: {
    loan: 1.0,
    cashManagement: 0.9,
    deposit: 0.7,
    forex: 0.65,
    investment: 0.6,
    card: 0.75,
  },
  investment: {
    investment: 1.0,
    forex: 0.9,
    deposit: 0.75,
    cashManagement: 0.7,
    loan: 0.6,
    card: 0.65,
  },
  stable: {
    deposit: 1.0,
    cashManagement: 0.85,
    investment: 0.75,
    forex: 0.6,
    loan: 0.55,
    card: 0.6,
  },
};

/** 설문 기반 matchScore 부여 */
const applySurveyMatchScores = (
  solutions: SolutionRecommendation[],
  answers: Record<number, SegmentType>,
  segment: SegmentType
) => {
  const confidence = computeConfidence(answers, segment); // 0~1

  // 기본점수: 65~100 (확신도 기반)
  const base = 65 + 35 * confidence;

  return solutions.map((s) => {
    const w = CATEGORY_WEIGHT[segment][s.category] ?? 0.65;
    const score = Math.round(base * w);
    return { ...s, matchScore: Math.max(40, Math.min(100, score)) };
  });
};

/** 카테고리 한글 라벨 */
const categoryLabel = (c: SolutionCategory) => {
  switch (c) {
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

export const analyzeFinance = (companyInfo: CompanyInfo): FinanceAnalysisResult => {
  const { surveyAnswers } = companyInfo;

  // 최종 segment는 설문 답변으로 계산
  const segment = calculateSegment(surveyAnswers);
  const segmentData = segmentInfo[segment];
  const diagnosisType = segmentData.name;

  // =========================
  // 1) segment 기반 솔루션(기본 세트)
  //    ✅ id 고유화
  //    ✅ 신탁(MMT), 신용/체크카드 추가
  // =========================
  const baseSolutions: SolutionRecommendation[] = [];

  if (segment === "loan") {
    baseSolutions.push(
      // 운전자금대출
      {
        id: "loan-working-1",
        category: "loan",
        name: "기업 운전자금 대출",
        description:
          "사업 운영에 필요한 유동성을 확보할 수 있는 맞춤형 운전자금 대출입니다.",
        matchScore: 0,
        icon: "credit-card",
      },
      // 시설자금대출
      {
        id: "loan-facility-1",
        category: "loan",
        name: "시설자금 대출",
        description: "설비 투자와 사업장 확장을 위한 중장기 대출 상품입니다.",
        matchScore: 0,
        icon: "building",
      },
      // 자금관리
      {
        id: "cash-cms-1",
        category: "cashManagement",
        name: "CMS 자금관리 서비스",
        description:
          "자금 흐름을 효율적으로 관리하고 모니터링할 수 있는 서비스입니다.",
        matchScore: 0,
        icon: "refresh-cw",
      },
      // 요구불예금(입출금성)
      {
        id: "dep-demand-1",
        category: "deposit",
        name: "기업 자유입출금 예금",
        description: "자금 운용의 유연성을 제공하는 기업용 입출금 통장입니다.",
        matchScore: 0,
        icon: "wallet",
      },
      // 신용카드
      {
        id: "card-credit-1",
        category: "card",
        name: "기업 신용카드",
        description: "기업 지출에 최적화된 신용카드로 결제 혜택 및 관리 편의성을 제공합니다.",
        matchScore: 0,
        icon: "credit-card",
      },
      // 체크카드
      {
        id: "card-debit-1",
        category: "card",
        name: "기업 체크카드",
        description: "법인 계좌와 연동하여 지출을 효율적으로 관리할 수 있는 체크카드입니다.",
        matchScore: 0,
        icon: "credit-card",
      }
    );
  } else if (segment === "investment") {
    baseSolutions.push(
      // 투자
      {
        id: "inv-fund-1",
        category: "investment",
        name: "기업 맞춤형 펀드",
        description:
          "기업 여유 자금을 효율적으로 운용할 수 있는 맞춤형 펀드 상품입니다.",
        matchScore: 0,
        icon: "trending-up",
      },
      // 신탁(잔액 관련) - 타입은 investment로 두되, id로 구분
      {
        id: "trust-mmt-1",
        category: "investment",
        name: "MMT(특정금전신탁) 운용",
        description:
          "대기성 자금을 데일리 단위로 효율적으로 운용할 수 있는 특정금전신탁(MMT) 안내입니다.",
        matchScore: 0,
        icon: "bar-chart",
      },
      // 외환
      {
        id: "fx-basic-1",
        category: "forex",
        name: "외화 운용/환율 우대",
        description:
          "외화예금 및 환율 우대 등 기본 외환 서비스를 통해 분산 운용을 지원합니다.",
        matchScore: 0,
        icon: "globe",
      },
      // 자금관리
      {
        id: "cash-cms-1",
        category: "cashManagement",
        name: "CMS 자금관리 서비스",
        description:
          "자금 흐름을 효율적으로 관리하고 모니터링할 수 있는 서비스입니다.",
        matchScore: 0,
        icon: "refresh-cw",
      },
      // 신용카드
      {
        id: "card-credit-1",
        category: "card",
        name: "기업 신용카드",
        description: "기업 지출에 최적화된 신용카드로 결제 혜택 및 관리 편의성을 제공합니다.",
        matchScore: 0,
        icon: "credit-card",
      },
      // 체크카드
      {
        id: "card-debit-1",
        category: "card",
        name: "기업 체크카드",
        description: "법인 계좌와 연동하여 지출을 효율적으로 관리할 수 있는 체크카드입니다.",
        matchScore: 0,
        icon: "credit-card",
      }
    );
  } else {
    // stable
    baseSolutions.push(
      // 거치식(정기예금/목돈굴리기)
      {
        id: "dep-term-1",
        category: "deposit",
        name: "기업 정기예금 플러스",
        description: "안정적인 수익과 유동성을 동시에 확보할 수 있는 예금 상품입니다.",
        matchScore: 0,
        icon: "piggy-bank",
      },
      // 요구불(입출금성)
      {
        id: "dep-demand-1",
        category: "deposit",
        name: "기업 자유입출금 예금",
        description: "필요 시 즉시 사용 가능한 유동성을 제공하는 입출금 통장입니다.",
        matchScore: 0,
        icon: "wallet",
      },
      // 자금관리
      {
        id: "cash-cms-1",
        category: "cashManagement",
        name: "CMS 자금관리 서비스",
        description: "안정적인 현금 흐름 관리를 위한 디지털 자금관리 솔루션입니다.",
        matchScore: 0,
        icon: "refresh-cw",
      },
      // 적립식(목돈만들기)
      {
        id: "dep-install-1",
        category: "deposit",
        name: "기업 적립식 예금(적금)",
        description: "정기/자유 적립 방식으로 목돈 마련을 지원하는 적립식 상품 안내입니다.",
        matchScore: 0,
        icon: "piggy-bank",
      },
      // 신탁(MMT)
      {
        id: "trust-mmt-1",
        category: "investment",
        name: "MMT(특정금전신탁) 운용",
        description:
          "대기성 자금을 데일리 단위로 효율적으로 운용할 수 있는 특정금전신탁(MMT) 안내입니다.",
        matchScore: 0,
        icon: "bar-chart",
      },
      // 신용카드
      {
        id: "card-credit-1",
        category: "card",
        name: "기업 신용카드",
        description: "기업 지출에 최적화된 신용카드로 결제 혜택 및 관리 편의성을 제공합니다.",
        matchScore: 0,
        icon: "credit-card",
      },
      // 체크카드
      {
        id: "card-debit-1",
        category: "card",
        name: "기업 체크카드",
        description: "법인 계좌와 연동하여 지출을 효율적으로 관리할 수 있는 체크카드입니다.",
        matchScore: 0,
        icon: "credit-card",
      }
    );
  }

  // =========================
  // 2) 설문 기반 matchScore 계산 + 정렬
  // =========================
  const scored = applySurveyMatchScores(baseSolutions, surveyAnswers, segment);
  const sorted = [...scored].sort((a, b) => b.matchScore - a.matchScore);

  // ✅ 기본은 top4
  let solutions = sorted.slice(0, 4);

  // ✅ 카드가 하나도 없으면: best card 1개를 top3 + bestCard로 보정
  const hasCard = solutions.some((s) => s.category === "card");
  if (!hasCard) {
    const bestCard = sorted.find((s) => s.category === "card");
    if (bestCard) {
      const top3 = sorted.filter((s) => s.id !== bestCard.id).slice(0, 3);
      solutions = [...top3, bestCard].sort((a, b) => b.matchScore - a.matchScore);
    }
  }

  // =========================
  // 3) 진단 문구 생성(설문/점수 기반)
  // =========================
  const total = Object.keys(surveyAnswers).length || 5;
  const counts = {
    loan: Object.values(surveyAnswers).filter((t) => t === "loan").length,
    investment: Object.values(surveyAnswers).filter((t) => t === "investment").length,
    stable: Object.values(surveyAnswers).filter((t) => t === "stable").length,
  };

  const confidence = computeConfidence(surveyAnswers, segment);
  const confidencePct = Math.round(confidence * 100);

  const top2 = solutions.slice(0, 2);
  const top2Summary = top2.map((s) => `${s.name}(${s.matchScore}점)`).join(", ");
  const topCats = Array.from(new Set(top2.map((s) => categoryLabel(s.category))));
  const topCatsText = topCats.join(" 및 ");

  const diagnosisDescription =
    `설문 응답 결과(여신 ${counts.loan}/${total}, 투자 ${counts.investment}/${total}, 안정 ${counts.stable}/${total})를 바탕으로 ` +
    `'${diagnosisType}' 성향으로 분류했습니다(일관성 ${confidencePct}%). ` +
    `추천 솔루션 중에서는 ${topCatsText} 영역의 적합도가 높게 나타났으며, ` +
    `우선 추천은 ${top2Summary} 순입니다.`;

  const rationale =
    `본 추천은 설문 응답(투표) 결과와 선택 일관성(확신도), 그리고 성향별 카테고리 중요도(가중치)를 결합해 ` +
    `솔루션별 적합도(matchScore)를 산출한 결과입니다.`;

  return {
    diagnosis: {
      type: diagnosisType,
      description: diagnosisDescription,
    },
    solutions,
    rationale,
    similarCompanyStats: {
      count: 120 + Math.floor(Math.random() * 80),
      commonPattern: `${diagnosisType} 금융 활용`,
    },
  };
};
