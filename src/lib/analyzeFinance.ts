import { CompanyInfo, FinanceAnalysisResult } from '@/types/finance';
import { industries, regions } from '@/data/industries';
import { segmentInfo } from '@/data/surveyQuestions';

export const analyzeFinance = (companyInfo: CompanyInfo): FinanceAnalysisResult => {
  const { industry, region, segment } = companyInfo;

  const getIndustryLabel = (major: string) => {
    return industries.major.find((i) => i.value === major)?.label || major;
  };

  const getRegionLabel = (city: string) => {
    return regions.cities.find((c) => c.value === city)?.label || city;
  };

  const segmentData = segmentInfo[segment];
  const diagnosisType = segmentData.name;
  const diagnosisDescription = segmentData.description;

  // Generate solutions based on segment
  const baseSolutions = [];

  if (segment === 'loan') {
    baseSolutions.push(
      {
        id: 'loan-1',
        category: 'loan' as const,
        name: '기업 운전자금 대출',
        description: '사업 운영에 필요한 유동성을 확보할 수 있는 맞춤형 운전자금 대출입니다.',
        matchScore: 96,
        icon: 'credit-card',
      },
      {
        id: 'loan-2',
        category: 'loan' as const,
        name: '시설자금 대출',
        description: '설비 투자와 사업장 확장을 위한 중장기 대출 상품입니다.',
        matchScore: 92,
        icon: 'building',
      },
      {
        id: 'cash-1',
        category: 'cashManagement' as const,
        name: 'CMS 자금관리 서비스',
        description: '자금 흐름을 효율적으로 관리하고 모니터링할 수 있는 서비스입니다.',
        matchScore: 85,
        icon: 'refresh-cw',
      },
      {
        id: 'deposit-1',
        category: 'deposit' as const,
        name: '기업 자유입출금 예금',
        description: '자금 운용의 유연성을 제공하는 기업용 입출금 통장입니다.',
        matchScore: 78,
        icon: 'wallet',
      }
    );
  } else if (segment === 'investment') {
    baseSolutions.push(
      {
        id: 'invest-1',
        category: 'investment' as const,
        name: '기업 맞춤형 펀드',
        description: '기업 여유 자금을 효율적으로 운용할 수 있는 맞춤형 펀드 상품입니다.',
        matchScore: 95,
        icon: 'trending-up',
      },
      {
        id: 'invest-2',
        category: 'investment' as const,
        name: '자산관리 신탁',
        description: '전문가가 관리하는 안정적인 자산 성장 솔루션입니다.',
        matchScore: 91,
        icon: 'bar-chart',
      },
      {
        id: 'deposit-1',
        category: 'deposit' as const,
        name: '기업 정기예금 플러스',
        description: '안정적인 수익과 유동성을 동시에 확보할 수 있는 예금 상품입니다.',
        matchScore: 84,
        icon: 'piggy-bank',
      },
      {
        id: 'cash-1',
        category: 'cashManagement' as const,
        name: 'CMS 자금관리 서비스',
        description: '자금 흐름을 효율적으로 관리하고 모니터링할 수 있는 서비스입니다.',
        matchScore: 76,
        icon: 'refresh-cw',
      }
    );
  } else {
    // stable
    baseSolutions.push(
      {
        id: 'deposit-1',
        category: 'deposit' as const,
        name: '기업 정기예금 플러스',
        description: '안정적인 수익과 유동성을 동시에 확보할 수 있는 예금 상품입니다.',
        matchScore: 97,
        icon: 'piggy-bank',
      },
      {
        id: 'deposit-2',
        category: 'deposit' as const,
        name: '기업 자유입출금 예금',
        description: '필요 시 즉시 사용 가능한 유동성을 제공하는 입출금 통장입니다.',
        matchScore: 93,
        icon: 'wallet',
      },
      {
        id: 'cash-1',
        category: 'cashManagement' as const,
        name: 'CMS 자금관리 서비스',
        description: '안정적인 현금 흐름 관리를 위한 디지털 자금관리 솔루션입니다.',
        matchScore: 86,
        icon: 'refresh-cw',
      },
      {
        id: 'cash-2',
        category: 'cashManagement' as const,
        name: '기업 모바일 뱅킹',
        description: '언제 어디서나 편리하게 자금을 관리할 수 있는 디지털 서비스입니다.',
        matchScore: 79,
        icon: 'smartphone',
      }
    );
  }

  const solutions = baseSolutions.slice(0, 4);

  // Generate rationale
  const industryName = getIndustryLabel(industry.major);
  const regionName = getRegionLabel(region.city);

  const rationaleBySegment = {
    loan: `${regionName} 소재 ${industryName} 기업 중 여신 활용형 성향을 보이는 기업들은 대출을 통한 자금 조달과 함께 효율적인 자금관리 서비스를 병행하는 경우가 많습니다. 성장 단계에 맞춘 유연한 대출 상품과 CMS 서비스를 함께 활용하시면 사업 확장에 효과적입니다.`,
    investment: `${regionName} 소재 ${industryName} 기업 중 투자 적극형 성향을 보이는 기업들은 여유 자금을 펀드나 신탁 상품으로 운용하면서 정기예금을 통해 안정성을 확보하는 패턴을 보입니다. 투자와 안정성의 균형을 맞춘 포트폴리오 구성을 추천드립니다.`,
    stable: `${regionName} 소재 ${industryName} 기업 중 안정 선호형 성향을 보이는 기업들은 정기예금과 자유입출금 예금을 중심으로 유동성을 확보하면서 CMS를 통해 현금 흐름을 관리하는 패턴이 일반적입니다. 원금 보전과 유동성 확보에 중점을 둔 상품 조합을 추천드립니다.`,
  };

  return {
    diagnosis: {
      type: diagnosisType,
      description: diagnosisDescription,
      score: 85 + Math.floor(Math.random() * 10),
    },
    solutions,
    rationale: rationaleBySegment[segment],
    similarCompanyStats: {
      count: 120 + Math.floor(Math.random() * 80),
      commonPattern: `${diagnosisType} 금융 활용`,
    },
  };
};
