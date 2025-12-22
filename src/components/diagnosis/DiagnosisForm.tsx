import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { industries, regions, fundPurposes } from '@/data/industries';
import { CompanyInfo } from '@/types/finance';
import { ArrowLeft, ArrowRight, Building2, MapPin, Wallet, Target, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DiagnosisFormProps {
  onSubmit: (data: CompanyInfo) => void;
  onBack: () => void;
}

type Step = 1 | 2 | 3 | 4;

export const DiagnosisForm = ({ onSubmit, onBack }: DiagnosisFormProps) => {
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState<CompanyInfo>({
    industry: { major: '', minor: '' },
    region: { city: '', district: '' },
    financialPreference: {
      depositFocus: false,
      loanFocus: false,
      foreignExchange: false,
      digitalChannel: false,
    },
    fundPurpose: '',
  });

  const steps = [
    { id: 1, title: '업종 선택', icon: Building2 },
    { id: 2, title: '지역 선택', icon: MapPin },
    { id: 3, title: '금융 성향', icon: Wallet },
    { id: 4, title: '자금 목적', icon: Target },
  ];

  const handleNext = () => {
    if (step < 4) setStep((prev) => (prev + 1) as Step);
    else handleSubmit();
  };

  const handlePrev = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
    else onBack();
  };

  const handleSubmit = () => {
    onSubmit(formData);
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.industry.major !== '';
      case 2:
        return formData.region.city !== '';
      case 3:
        return true; // Optional
      case 4:
        return formData.fundPurpose !== '';
      default:
        return false;
    }
  };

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
                  'flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300',
                  step === s.id
                    ? 'bg-primary text-primary-foreground'
                    : step > s.id
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {step > s.id ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <s.icon className="w-4 h-4" />
                )}
                <span className="text-sm font-medium hidden sm:inline">{s.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'w-8 h-0.5 mx-2 transition-colors duration-300',
                    step > s.id ? 'bg-accent' : 'bg-muted'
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
            <PreferenceStep
              value={formData.financialPreference}
              onChange={(financialPreference) =>
                setFormData({ ...formData, financialPreference })
              }
            />
          )}
          {step === 4 && (
            <PurposeStep
              value={formData.fundPurpose}
              onChange={(fundPurpose) => setFormData({ ...formData, fundPurpose })}
            />
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            <Button variant="outline" onClick={handlePrev}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {step === 1 ? '처음으로' : '이전'}
            </Button>
            <Button
              variant="accent"
              onClick={handleNext}
              disabled={!canProceed()}
            >
              {step === 4 ? '진단 시작' : '다음'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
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
              onClick={() => onChange({ major: industry.value, minor: '' })}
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
              onClick={() => onChange({ city: city.value, district: '' })}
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

interface PreferenceStepProps {
  value: {
    depositFocus: boolean;
    loanFocus: boolean;
    foreignExchange: boolean;
    digitalChannel: boolean;
  };
  onChange: (value: {
    depositFocus: boolean;
    loanFocus: boolean;
    foreignExchange: boolean;
    digitalChannel: boolean;
  }) => void;
}

const PreferenceStep = ({ value, onChange }: PreferenceStepProps) => {
  const preferences = [
    {
      key: 'depositFocus',
      label: '예금 중심',
      description: '안정적인 자금 운용과 예금 이자 수익 중시',
    },
    {
      key: 'loanFocus',
      label: '대출 중심',
      description: '사업 확장을 위한 외부 자금 활용',
    },
    {
      key: 'foreignExchange',
      label: '외환 거래',
      description: '수출입 또는 해외 거래 관련 외환 서비스 필요',
    },
    {
      key: 'digitalChannel',
      label: '디지털 채널 위주',
      description: '온라인/모바일 뱅킹 선호',
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          금융 이용 성향을 선택해주세요
        </h2>
        <p className="text-muted-foreground text-sm">
          해당하는 항목을 모두 선택해주세요 (복수 선택 가능)
        </p>
      </div>

      <div className="space-y-3">
        {preferences.map((pref) => (
          <div
            key={pref.key}
            onClick={() =>
              onChange({ ...value, [pref.key]: !value[pref.key] })
            }
            className={cn(
              'p-4 rounded-xl border-2 cursor-pointer transition-all duration-300',
              value[pref.key]
                ? 'border-accent bg-accent/10'
                : 'border-border hover:border-muted-foreground/30'
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
                  value[pref.key]
                    ? 'border-accent bg-accent'
                    : 'border-muted-foreground/30'
                )}
              >
                {value[pref.key] && <Check className="w-4 h-4 text-accent-foreground" />}
              </div>
              <div>
                <p className="font-medium text-foreground">{pref.label}</p>
                <p className="text-sm text-muted-foreground">{pref.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface PurposeStepProps {
  value: string;
  onChange: (value: string) => void;
}

const PurposeStep = ({ value, onChange }: PurposeStepProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          현재 가장 중요한 자금 목적은 무엇인가요?
        </h2>
        <p className="text-muted-foreground text-sm">
          주요 자금 니즈에 맞춰 최적의 솔루션을 추천합니다
        </p>
      </div>

      <div className="space-y-3">
        {fundPurposes.map((purpose) => (
          <div
            key={purpose.value}
            onClick={() => onChange(purpose.value)}
            className={cn(
              'p-5 rounded-xl border-2 cursor-pointer transition-all duration-300',
              value === purpose.value
                ? 'border-accent bg-accent/10 shadow-glow'
                : 'border-border hover:border-muted-foreground/30'
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
                  value === purpose.value
                    ? 'border-accent bg-accent'
                    : 'border-muted-foreground/30'
                )}
              >
                {value === purpose.value && (
                  <div className="w-2 h-2 rounded-full bg-accent-foreground" />
                )}
              </div>
              <div>
                <p className="font-semibold text-foreground">{purpose.label}</p>
                <p className="text-sm text-muted-foreground">{purpose.description}</p>
              </div>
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
        'px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all duration-300',
        selected
          ? 'border-accent bg-accent/10 text-foreground'
          : 'border-border bg-card text-muted-foreground hover:border-muted-foreground/30 hover:text-foreground'
      )}
    >
      {children}
    </button>
  );
};
