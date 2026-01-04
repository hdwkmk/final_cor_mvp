import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CompanyInfo, FinanceAnalysisResult } from '@/types/finance';
import { industries, regions } from '@/data/industries';
import { segmentInfo } from '@/data/surveyQuestions';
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
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResultPageProps {
  companyInfo: CompanyInfo;
  result: FinanceAnalysisResult;
  onRestart: () => void;
}

export const ResultPage = ({ companyInfo, result, onRestart }: ResultPageProps) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'deposit':
        return PiggyBank;
      case 'loan':
        return CreditCard;
      case 'forex':
        return Globe;
      case 'cashManagement':
        return RefreshCw;
      case 'investment':
        return TrendingUp;
      default:
        return Wallet;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'deposit':
        return '예금';
      case 'loan':
        return '대출';
      case 'forex':
        return '외환';
      case 'cashManagement':
        return '자금관리';
      case 'investment':
        return '투자';
      default:
        return '기타';
    }
  };

  const getIndustryLabel = (major: string) => {
    return industries.major.find((i) => i.value === major)?.label || major;
  };

  const getRegionLabel = (city: string) => {
    return regions.cities.find((c) => c.value === city)?.label || city;
  };

  const segmentLabel = segmentInfo[companyInfo.segment].name;

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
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
              <span className="text-sm font-medium">{getIndustryLabel(companyInfo.industry.major)}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5">
              <Landmark className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">{getRegionLabel(companyInfo.region.city)}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10">
              <BarChart3 className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium">{segmentLabel}</span>
            </div>
          </div>
        </Card>

        {/* Diagnosis Card */}
        <Card className="p-8 mb-8 bg-gradient-primary text-primary-foreground shadow-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-accent" />
            </div>
            <div>
              <p className="text-primary-foreground/60 text-sm mb-1">진단 결과</p>
              <h2 className="text-2xl font-bold mb-3">{result.diagnosis.type}</h2>
              <p className="text-primary-foreground/80">{result.diagnosis.description}</p>
            </div>
          </div>

          {/* Similar Company Stats */}
          <div className="mt-6 pt-6 border-t border-primary-foreground/20">
            <div className="flex items-center gap-2 text-primary-foreground/60 text-sm">
              <Users className="w-4 h-4" />
              <span>유사 기업 {result.similarCompanyStats.count}개사 분석 기반</span>
            </div>
          </div>
        </Card>

        {/* Recommended Solutions */}
        <div className="mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="text-xl font-bold text-foreground mb-6">추천 금융 솔루션</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {result.solutions.map((solution, index) => {
              const Icon = getCategoryIcon(solution.category);
              return (
                <Card
                  key={solution.id || index}
                  className="p-6 shadow-card hover:shadow-card-hover transition-all duration-300 animate-scale-in"
                  style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center',
                        solution.matchScore >= 90
                          ? 'bg-accent/20 text-accent'
                          : 'bg-primary/10 text-primary'
                      )}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {getCategoryLabel(solution.category)}
                        </span>
                        {solution.matchScore >= 90 && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                            추천
                          </span>
                        )}
                      </div>
                      <h4 className="font-semibold text-foreground mb-2">{solution.name}</h4>
                      <p className="text-sm text-muted-foreground">{solution.description}</p>
                    </div>
                  </div>
                  
                  {/* Match Score Bar */}
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-muted-foreground">적합도</span>
                      <span className="font-medium text-foreground">{solution.matchScore}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          solution.matchScore >= 90
                            ? 'bg-gradient-accent'
                            : 'bg-primary'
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
        <Card className="p-6 mb-8 bg-muted/50 border-dashed animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground mb-1">추천 근거</p>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {result.rationale}
              </p>
            </div>
          </div>
        </Card>

        {/* CTA Section */}
        <Card className="p-8 text-center shadow-card animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <h3 className="text-xl font-bold text-foreground mb-3">
            은행 상담을 통해 더 자세한 안내를 받으세요
          </h3>
          <p className="text-muted-foreground mb-6">
            이 결과를 바탕으로 은행 상담을 진행할 수 있습니다.<br />
            상담 요청 시, 입력한 정보와 추천 결과가 은행에 전달됩니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="accent" size="xl" className="group">
              은행 상담 신청하기
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="outline" size="lg" onClick={onRestart}>
              <RefreshCw className="w-4 h-4 mr-2" />
              다시 진단하기
            </Button>
          </div>
        </Card>

        {/* Disclaimer */}
        <p className="text-center text-xs text-muted-foreground mt-8">
          본 결과는 유사 기업의 금융 이용 패턴을 기반으로 한 참고용 분석이며,<br />
          실제 금융 상품 이용은 은행 상담을 통해 확정됩니다.
        </p>
      </div>
    </div>
  );
};
