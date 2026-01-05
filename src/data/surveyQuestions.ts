// surveyQuestions.ts

// CSV cluster 값과 매핑되는 세그먼트 타입
export type SegmentType = 'loan' | 'investment' | 'stable';

export interface SurveyOption {
  type: SegmentType;
  label: string;
  description: string;
}

export interface SurveyQuestion {
  id: number;
  question: string;
  options: SurveyOption[];
}

export const surveyQuestions: SurveyQuestion[] = [
  {
    id: 1,
    question: '귀사의 자금 운용에서 가장 중요하게 생각하는 요소는 무엇입니까?',
    options: [
      {
        type: 'loan',
        label: '사업 확장을 위한 자금 조달',
        description: '사업 확장을 위해 외부 자금을 적극적으로 조달하고 활용하는 것이 중요하다',
      },
      {
        type: 'investment',
        label: '여유 자금의 수익 창출',
        description: '여유 자금을 활용해 투자 수익을 창출하고 자산을 늘리는 것이 중요하다',
      },
      {
        type: 'stable',
        label: '현금 흐름의 안정성',
        description: '현금 흐름의 안정성과 유동성을 유지하는 것이 가장 중요하다',
      },
    ],
  },
  {
    id: 2,
    question: '귀사의 자금 운용 방식에 가장 가까운 것은 무엇입니까?',
    options: [
      {
        type: 'loan',
        label: '대출 활용 중심',
        description: '대출을 활용해 운영 자금이나 시설 투자를 적극적으로 진행한다',
      },
      {
        type: 'investment',
        label: '투자 상품 중심',
        description: '대출보다는 투자 상품을 통해 자금을 운용하는 편이다',
      },
      {
        type: 'stable',
        label: '예금 위주 운용',
        description: '대출과 투자는 최소화하고 안정적인 예금 위주로 운용한다',
      },
    ],
  },
  {
    id: 3,
    question: '여유 자금이 발생했을 때 귀사의 일반적인 선택은 무엇입니까?',
    options: [
      {
        type: 'loan',
        label: '사업에 즉시 재투입',
        description: '사업 운영이나 확장을 위해 즉시 재투입한다',
      },
      {
        type: 'investment',
        label: '투자 상품으로 운용',
        description: '펀드, 신탁, 연금 등 투자 상품으로 운용한다',
      },
      {
        type: 'stable',
        label: '예·적금으로 보관',
        description: '요구불예금이나 예·적금으로 안전하게 보관한다',
      },
    ],
  },
  {
    id: 4,
    question: '금융상품을 선택할 때 가장 중요하게 고려하는 기준은 무엇입니까?',
    options: [
      {
        type: 'loan',
        label: '자금 조달의 유연성',
        description: '한도, 금리, 상환 조건 등 자금 조달의 유연성',
      },
      {
        type: 'investment',
        label: '수익률과 자산 성장',
        description: '수익률과 중장기적인 자산 성장 가능성',
      },
      {
        type: 'stable',
        label: '원금 보전과 유동성',
        description: '원금 보전과 필요 시 즉시 사용 가능한 유동성',
      },
    ],
  },
  {
    id: 5,
    question: '귀사의 자금 관리 성향을 가장 잘 설명하는 문장은 무엇입니까?',
    options: [
      {
        type: 'loan',
        label: '성장을 위해 금융 비용을 감수',
        description: '성장을 위해 일정 수준의 금융 비용과 리스크를 감수할 수 있다',
      },
      {
        type: 'investment',
        label: '리스크 관리하며 수익 추구',
        description: '리스크를 관리하면서도 수익 기회를 적극적으로 추구한다',
      },
      {
        type: 'stable',
        label: '안정성과 예측 가능성 중시',
        description: '수익보다는 안정성과 예측 가능한 자금 흐름을 중시한다',
      },
    ],
  },
];

// 세그먼트 정보 (CSV cluster 값과 매핑)
export const segmentInfo: Record<
  SegmentType,
  { name: string; description: string; csvLabel: string }
> = {
  loan: {
    name: '여신 확장형',
    csvLabel: '여신 확장형',
    description:
      '사업 성장을 위해 외부 자금을 적극적으로 활용하는 유형입니다. 대출 상품과 자금 조달 솔루션에 높은 관심을 보입니다.',
  },
  investment: {
    name: '투자 활용형',
    csvLabel: '투자 활용형',
    description:
      '여유 자금을 활용해 수익을 창출하고 자산을 성장시키는 데 관심이 높은 유형입니다. 투자 상품과 자산관리 서비스에 적합합니다.',
  },
  stable: {
    name: '안정형',
    csvLabel: '안정형',
    description:
      '현금 흐름의 안정성과 유동성을 최우선으로 생각하는 유형입니다. 예금 상품과 안정적인 자금관리 서비스를 선호합니다.',
  },
};

// ✅ 선택 결과(answers)로 최종 세그먼트 계산
// - 동점이면 5번(성향 문항) 답을 우선
export const calculateSegment = (answers: Record<number, SegmentType>): SegmentType => {
  const scores: Record<SegmentType, number> = {
    loan: 0,
    investment: 0,
    stable: 0,
  };

  Object.values(answers).forEach((type) => {
    scores[type]++;
  });

  const max = Math.max(scores.loan, scores.investment, scores.stable);

  const tied = (Object.entries(scores) as [SegmentType, number][])
    .filter(([, s]) => s === max)
    .map(([t]) => t);

  if (tied.length === 1) return tied[0];

  const q5 = answers[5];
  if (q5 && tied.includes(q5)) return q5;

  return 'stable';
};
