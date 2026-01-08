import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { industries, regions } from "@/data/industries";
import {
  surveyQuestions,
  calculateSegment,
  SegmentType,
} from "@/data/surveyQuestions";
import { CompanyInfo } from "@/types/finance";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  ClipboardList,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DiagnosisFormProps {
  onSubmit: (data: CompanyInfo) => void;
  onBack: () => void;
}

type Step = 1 | 2 | 3;

export const DiagnosisForm = ({ onSubmit, onBack }: DiagnosisFormProps) => {
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState<Omit<CompanyInfo, "segment">>({
    industry: { major: "", minor: "" },
    region: { city: "", district: "" },
    surveyAnswers: {},
  });

  const steps = [
    { id: 1, title: "업종 선택", icon: Building2 },
    { id: 2, title: "지역 선택", icon: MapPin },
    { id: 3, title: "금융 성향 진단", icon: ClipboardList },
  ];

  const handleNext = () => {
    if (step < 3) setStep((prev) => (prev + 1) as Step);
    else handleSubmit();
  };

  const handlePrev = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
    else onBack();
  };

  const handleSubmit = () => {
    const segment = calculateSegment(formData.surveyAnswers);
    onSubmit({ ...formData, segment });
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.industry.major !== "";
      case 2:
        return formData.region.city !== "";
      case 3:
        return Object.keys(formData.surveyAnswers).length === surveyQuestions.length;
      default:
        return false;
    }
  };

  const answeredCount = Object.keys(formData.surveyAnswers).length;

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            기업 금융 니즈 진단
          </h1>
          <p className="text-muted-foreground">
            간단한 정보 입력으로 맞춤형 금융 솔루션을 추천받으세요
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-12">
          {steps.map((s, index) => (
            <div key={s.id} className="flex items-center">
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300",
                  step === s.id
                    ? "bg-primary text-primary-foreground"
                    : step > s.id
                      ? "bg-[#00c7a9]/20 text-[#00c7a9]"
                      : "bg-muted text-muted-foreground"
                )}
              >
                {step > s.id ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <s.icon className="w-4 h-4" />
                )}
                <span className="text-sm font-medium hidden sm:inline">
                  {s.title}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-8 h-0.5 mx-2 transition-colors duration-300",
                    step > s.id ? "bg-[#00c7a9]" : "bg-muted"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <Card className="p-8 shadow-card animate-scale-in">
          {step === 1 && (
            <IndustryStep
              value={formData.industry}
              onChange={(industry) => setFormData({ ...formData, industry })}
            />
          )}

          {step === 2 && (
            <RegionStep
              value={formData.region}
              onChange={(region) => setFormData({ ...formData, region })}
            />
          )}

          {step === 3 && (
            <SurveyStep
              value={formData.surveyAnswers}
              onChange={(surveyAnswers) =>
                setFormData({ ...formData, surveyAnswers })
              }
            />
          )}

          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            {/* 처음으로 / 이전 */}
            <Button
              onClick={handlePrev}
              className={cn(
                "border border-[#01c7a8]",
                "text-[#01c7a8] bg-white",
                "hover:bg-[#01c7a8]/10",
                "disabled:border-[#01c7a8]/40 disabled:text-[#01c7a8]/40",
                "transition-colors"
              )}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {step === 1 ? "처음으로" : "이전"}
            </Button>

            <div className="flex items-center gap-4">
              {step === 3 && (
                <span className="text-sm text-muted-foreground">
                  {answeredCount}/{surveyQuestions.length} 응답 완료
                </span>
              )}

              {/* 다음 / 진단 시작 */}
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className={cn(
                  "bg-[#01c7a8] text-white",
                  "hover:bg-[#01c7a8]/90",
                  "disabled:bg-[#01c7a8]/40 disabled:cursor-not-allowed"
                )}
              >
                {step === 3 ? "진단 시작" : "다음"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

interface IndustryStepProps {
  value: { major: string; minor: string };
  onChange: (value: { major: string; minor: string }) => void;
}

const IndustryStep = ({ value, onChange }: IndustryStepProps) => {
  const minorOptions = value.major
    ? industries.minor[value.major as keyof typeof industries.minor] || []
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          업종을 선택해주세요
        </h2>
        <p className="text-muted-foreground text-sm">
          귀사의 주요 업종을 선택하면 유사 기업의 금융 패턴을 분석합니다
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          대분류
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {industries.major.map((industry) => (
            <SelectButton
              key={industry.value}
              selected={value.major === industry.value}
              onClick={() => onChange({ major: industry.value, minor: "" })}
            >
              {industry.label}
            </SelectButton>
          ))}
        </div>
      </div>

      {value.major && (
        <div className="animate-slide-up">
          <label className="block text-sm font-medium text-foreground mb-3">
            중분류 <span className="text-muted-foreground">(선택)</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {minorOptions.map((industry) => (
              <SelectButton
                key={industry.value}
                selected={value.minor === industry.value}
                onClick={() => onChange({ ...value, minor: industry.value })}
              >
                {industry.label}
              </SelectButton>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface RegionStepProps {
  value: { city: string; district: string };
  onChange: (value: { city: string; district: string }) => void;
}

const RegionStep = ({ value, onChange }: RegionStepProps) => {
  const districtOptions = value.city
    ? regions.districts[value.city as keyof typeof regions.districts] || []
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          사업장 지역을 선택해주세요
        </h2>
        <p className="text-muted-foreground text-sm">
          지역별 금융 환경과 특성을 반영하여 분석합니다
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          시/도
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {regions.cities.map((city) => (
            <SelectButton
              key={city.value}
              selected={value.city === city.value}
              onClick={() => onChange({ city: city.value, district: "" })}
            >
              {city.label}
            </SelectButton>
          ))}
        </div>
      </div>

      {districtOptions.length > 0 && (
        <div className="animate-slide-up">
          <label className="block text-sm font-medium text-foreground mb-3">
            시/군/구 <span className="text-muted-foreground">(선택)</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {districtOptions.map((district) => (
              <SelectButton
                key={district.value}
                selected={value.district === district.value}
                onClick={() => onChange({ ...value, district: district.value })}
              >
                {district.label}
              </SelectButton>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface SurveyStepProps {
  value: Record<number, SegmentType>;
  onChange: (value: Record<number, SegmentType>) => void;
}

const SurveyStep = ({ value, onChange }: SurveyStepProps) => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          금융 이용 성향 진단
        </h2>
        <p className="text-muted-foreground text-sm">
          각 질문에 대해 귀사에 가장 가까운 답변을 선택해주세요
        </p>
      </div>

      <div className="space-y-8">
        {surveyQuestions.map((q, index) => (
          <div key={q.id} className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center">
                {index + 1}
              </span>
              <h3 className="font-medium text-foreground leading-relaxed">
                {q.question}
              </h3>
            </div>

            <div className="space-y-2 ml-10">
              {q.options.map((option) => {
                const selected = value[q.id] === option.type;

                return (
                  <div
                    key={option.type}
                    onClick={() => onChange({ ...value, [q.id]: option.type })}
                    className={cn(
                      "p-4 rounded-xl border-2 cursor-pointer transition-all duration-300",
                      selected
                        ? "border-[#01c7a8] bg-[#01c7a8]/10"
                        : "border-border hover:border-[#01c7a8]/40"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "w-5 h-5 mt-0.5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0",
                          selected
                            ? "border-[#01c7a8] bg-[#01c7a8]"
                            : "border-[#01c7a8]"
                        )}
                      >
                        {selected && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>

                      <p className="text-foreground leading-relaxed">
                        {option.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface SelectButtonProps {
  children: React.ReactNode;
  selected: boolean;
  onClick: () => void;
}

const SelectButton = ({ children, selected, onClick }: SelectButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all duration-300",
        selected
          ? "border-[#00c7a9] bg-[#00c7a9]/10 text-foreground"
          : "border-border bg-card text-muted-foreground hover:border-[#00c7a9]/40 hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
};
