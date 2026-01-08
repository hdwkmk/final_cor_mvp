import { useEffect, useState } from "react";
import { TrendingUp, Database, Sparkles, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisLoadingProps {
  onComplete: () => void;
}

export const AnalysisLoading = ({ onComplete }: AnalysisLoadingProps) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { icon: Database, text: "입력된 기업 정보 분석 중..." },
    { icon: TrendingUp, text: "유사 기업의 금융 패턴 수집 중..." },
    { icon: Sparkles, text: "AI가 최적의 금융 솔루션 탐색 중..." },
    { icon: CheckCircle, text: "맞춤형 추천 결과 생성 완료!" },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(interval);
        setTimeout(onComplete, 800);
        return prev;
      });
    }, 3600);

    return () => clearInterval(interval);
  }, [onComplete]);

  const doneColor = "#01c7a8";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Animated Graphic */}
        <div className="relative w-40 h-40 mx-auto mb-12">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border-4 border-muted animate-pulse" />

          {/* Spinning gradient ring */}
          <div
            className="absolute inset-2 rounded-full bg-gradient-accent opacity-20 animate-spin"
            style={{ animationDuration: "3s" }}
          />

          {/* Inner circle with icon */}
          <div className="absolute inset-4 rounded-full bg-gradient-primary flex items-center justify-center">
            <Sparkles className="w-12 h-12 text-accent animate-pulse" />
          </div>

          {/* Floating particles */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-accent animate-float"
              style={{
                top: `${20 + Math.random() * 60}%`,
                left: `${20 + Math.random() * 60}%`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-foreground mb-4">
          금융 니즈를 분석하고 있습니다
        </h2>
        <p className="text-muted-foreground mb-12">
          유사 기업의 금융 이용 패턴을 분석 중입니다
        </p>

        {/* Progress Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => {
            const isDone = index < currentStep;
            const isCurrent = index === currentStep;

            return (
              <div
                key={index}
                className={cn(
                  "flex items-center gap-3 p-4 rounded-xl transition-all duration-500",
                  isDone
                    ? "bg-[#01c7a8]/10 text-foreground"
                    : isCurrent
                    ? "bg-[#01c7a8]/5 text-foreground animate-pulse"
                    : "text-muted-foreground/50"
                )}
              >
                    
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                    isDone
                      ? "text-white"
                      : isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  )}
                  style={isDone ? { backgroundColor: doneColor } : undefined}
                >
                  <step.icon className="w-5 h-5" />
                </div>

                <span className="font-medium">{step.text}</span>

                {isDone && (
                  <CheckCircle
                    className="w-5 h-5 ml-auto"
                    style={{ color: doneColor }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
