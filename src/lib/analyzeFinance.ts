import { CompanyInfo, FinanceAnalysisResult } from '@/types/finance';
import { industries, regions, fundPurposes } from '@/data/industries';

export const analyzeFinance = (companyInfo: CompanyInfo): FinanceAnalysisResult => {
  const { industry, region, financialPreference, fundPurpose } = companyInfo;

  // Determine diagnosis type based on inputs
  let diagnosisType = '';
  let diagnosisDescription = '';
  let solutions = [];

  const getIndustryLabel = (major: string) => {
    return industries.major.find((i) => i.value === major)?.label || major;
  };

  const getRegionLabel = (city: string) => {
    return regions.cities.find((c) => c.value === city)?.label || city;
  };

  // Diagnosis logic based on fund purpose and preferences
  switch (fundPurpose) {
    case 'operation':
      diagnosisType = '운영자금 안정형';
      diagnosisDescription = '일상적인 사업 운영을 위한 안정적인 자금 관리가 필요한 유형입니다. 유동성 확보와 효율적인 자금 운용이 핵심 과제입니다.';
      break;
    case 'facility':
      diagnosisType = '설비투자 성장형';
      diagnosisDescription = '사업 확장과 시설 투자를 위한 중장기 자금 조달이 필요한 유형입니다. 투자 계획에 맞춘 자금 조달 전략이 중요합니다.';
      break;
    case 'forex':
      diagnosisType = '글로벌 거래형';
      diagnosisDescription = '해외 거래 및 외환 관리가 필요한 글로벌 비즈니스 유형입니다. 환율 변동 관리와 수출입 금융이 핵심입니다.';
      break;
    case 'cashManagement':
      diagnosisType = '디지털 효율형';
      diagnosisDescription = '자금 흐름의 자동화와 디지털 관리가 필요한 유형입니다. 업무 효율성과 비용 절감이 주요 관심사입니다.';
      break;
    default:
      diagnosisType = '종합 관리형';
      diagnosisDescription = '다양한 금융 니즈를 균형있게 관리해야 하는 유형입니다.';
  }

  // Add financial preference to diagnosis
  const preferenceLabels = {
    conservative: '보수적 안정형',
    investment: '투자 활용형',
    loan: '여신 확장형',
  };
  
  if (financialPreference) {
    diagnosisType += ` (${preferenceLabels[financialPreference]})`;
  }

  // Generate solutions based on analysis
  const baseSolutions = [];

  // Always recommend based on primary purpose and financial preference
  if (fundPurpose === 'operation' || financialPreference === 'conservative') {
    baseSolutions.push({
      id: 'deposit-1',
      category: 'deposit' as const,
      name: '기업 정기예금 플러스',
      description: '안정적인 수익과 유동성을 동시에 확보할 수 있는 맞춤형 예금 상품입니다.',
      matchScore: financialPreference === 'conservative' ? 95 : (fundPurpose === 'operation' ? 92 : 78),
      icon: 'piggy-bank',
    });
  }

  if (fundPurpose === 'facility' || financialPreference === 'loan' || fundPurpose === 'operation') {
    baseSolutions.push({
      id: 'loan-1',
      category: 'loan' as const,
      name: fundPurpose === 'facility' ? '시설자금 대출' : '운전자금 대출',
      description: fundPurpose === 'facility' 
        ? '설비 투자와 사업장 확장을 위한 중장기 대출 상품입니다.'
        : '일상적인 사업 운영을 위한 유연한 운전자금 대출입니다.',
      matchScore: financialPreference === 'loan' ? 96 : (fundPurpose === 'facility' ? 94 : 85),
      icon: 'credit-card',
    });
  }

  if (fundPurpose === 'forex') {
    baseSolutions.push({
      id: 'forex-1',
      category: 'forex' as const,
      name: '수출입 외환 패키지',
      description: '환율 변동 리스크 관리와 수출입 대금 결제를 지원하는 종합 외환 서비스입니다.',
      matchScore: 96,
      icon: 'globe',
    });
  }
  
  // Add investment products for investment-focused preference
  if (financialPreference === 'investment') {
    baseSolutions.push({
      id: 'invest-1',
      category: 'deposit' as const,
      name: '기업 자산운용 솔루션',
      description: '여유 자금의 수익성을 극대화하는 맞춤형 자산운용 상품입니다.',
      matchScore: 94,
      icon: 'trending-up',
    });
  }

  if (fundPurpose === 'cashManagement') {
    baseSolutions.push({
      id: 'cash-1',
      category: 'cashManagement' as const,
      name: 'CMS 자금관리 서비스',
      description: '자동이체, 급여관리, 자금 모니터링을 통합 지원하는 디지털 자금관리 솔루션입니다.',
      matchScore: 95,
      icon: 'refresh-cw',
    });
  }

  // Ensure at least 3-4 recommendations
  if (baseSolutions.length < 3) {
    if (!baseSolutions.find(s => s.category === 'deposit')) {
      baseSolutions.push({
        id: 'deposit-2',
        category: 'deposit' as const,
        name: '기업 자유입출금 예금',
        description: '자금 운용의 유연성을 제공하는 기업용 입출금 통장입니다.',
        matchScore: 70,
        icon: 'wallet',
      });
    }
    if (!baseSolutions.find(s => s.category === 'cashManagement')) {
      baseSolutions.push({
        id: 'cash-2',
        category: 'cashManagement' as const,
        name: '기업 모바일 뱅킹',
        description: '언제 어디서나 편리하게 기업 자금을 관리할 수 있는 디지털 서비스입니다.',
        matchScore: 75,
        icon: 'smartphone',
      });
    }
  }

  // Sort by match score
  solutions = baseSolutions.sort((a, b) => b.matchScore - a.matchScore).slice(0, 4);

  // Generate rationale
  const industryName = getIndustryLabel(industry.major);
  const regionName = getRegionLabel(region.city);
  const purposeName = fundPurposes.find(p => p.value === fundPurpose)?.label || '사업 운영';

  const preferenceRationale = financialPreference === 'conservative' 
    ? '안정적인 자금 운용을 중시하는 보수적 안정형 기업들은 예금 상품을 중심으로 리스크를 최소화하는 패턴을 보입니다.'
    : financialPreference === 'investment'
    ? '적극적인 자산 운용을 선호하는 투자 활용형 기업들은 여유 자금의 수익성을 극대화하는 전략을 활용합니다.'
    : financialPreference === 'loan'
    ? '성장을 위해 외부 자금을 적극 활용하는 여신 확장형 기업들은 다양한 대출 상품을 전략적으로 활용합니다.'
    : '균형 잡힌 금융 전략으로 예금과 대출을 함께 활용하는 패턴을 보입니다.';

  const rationale = `입력하신 기업 정보와 유사한 ${regionName} 소재 ${industryName} 기업들은 ${purposeName}을 위해 ${solutions[0].name}과 ${solutions[1]?.name || '자금관리 서비스'}를 함께 이용하는 경우가 많습니다. ${preferenceRationale}`;

  return {
    diagnosis: {
      type: diagnosisType,
      description: diagnosisDescription,
      score: 85 + Math.floor(Math.random() * 10),
    },
    solutions,
    rationale,
    similarCompanyStats: {
      count: 120 + Math.floor(Math.random() * 80),
      commonPattern: `${purposeName} 중심 금융 활용`,
    },
  };
};
