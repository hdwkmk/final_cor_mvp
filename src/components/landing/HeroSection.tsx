import { Button } from '@/components/ui/button';
import { ArrowRight, Building2, TrendingUp, Shield } from 'lucide-react';

interface HeroSectionProps {
  onStart: () => void;
}

export const HeroSection = ({ onStart }: HeroSectionProps) => {
  return (
    <section className="relative min-h-screen bg-gradient-hero overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-accent rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative container mx-auto px-4 py-20 lg:py-32">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground/80 text-sm mb-8 animate-fade-in">
            <TrendingUp className="w-4 h-4" />
            <span>AI 기반 기업금융 매칭 시스템</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight mb-6 animate-slide-up">
            우리 회사에 맞는{' '}
            <span className="text-gradient">금융 솔루션</span>을<br />
            AI가 찾아드립니다
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-primary-foreground/70 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            업종과 지역, 금융 이용 성향만 선택하면<br />
            유사 기업들의 금융 패턴을 분석해 최적의 금융 조합을 제안합니다
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Button variant="hero" onClick={onStart} className="group">
              금융 니즈 진단 시작하기
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="heroOutline">
              서비스 알아보기
            </Button>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <FeatureCard
              icon={<Building2 className="w-6 h-6" />}
              title="기업 맞춤형"
              description="업종별, 규모별 특성을 반영한 정확한 분석"
            />
            <FeatureCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="데이터 기반"
              description="유사 기업들의 실제 금융 이용 패턴 분석"
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="신뢰할 수 있는"
              description="국내 주요 은행 연계 상담 서비스"
            />
          </div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </section>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  return (
    <div className="p-6 rounded-xl bg-primary-foreground/5 border border-primary-foreground/10 backdrop-blur-sm hover:bg-primary-foreground/10 transition-all duration-300">
      <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center text-accent mb-4 mx-auto">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-primary-foreground mb-2">{title}</h3>
      <p className="text-sm text-primary-foreground/60">{description}</p>
    </div>
  );
};
