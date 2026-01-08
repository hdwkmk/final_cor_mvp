// "use client";

// import * as React from "react";
// import { cn } from "@/lib/utils";
// import { Button } from "@/components/ui/button";
// import {
//   surveyQuestions,
//   calculateSegment,
//   type SegmentType,
// } from "@/data/surveyQuestions";

// type Answers = Record<number, SegmentType>;

// interface SurveyFormProps {
//   onSubmit?: (payload: { segment: SegmentType; answers: Answers }) => void;
//   defaultAnswers?: Partial<Answers>;
//   submitLabel?: string;
// }

// export function SurveyForm({
//   onSubmit,
//   defaultAnswers,
//   submitLabel = "제출하기",
// }: SurveyFormProps) {
//   const [answers, setAnswers] = React.useState<Answers>(() => {
//     const base: Answers = {} as Answers;
//     if (defaultAnswers) {
//       for (const [k, v] of Object.entries(defaultAnswers)) {
//         const qid = Number(k);
//         if (v) base[qid] = v;
//       }
//     }
//     return base;
//   });

//   const total = surveyQuestions.length;
//   const answeredCount = Object.keys(answers).length;
//   const allAnswered = answeredCount === total;

//   const pick = (qid: number, type: SegmentType) => {
//     setAnswers((prev) => ({ ...prev, [qid]: type }));
//   };

//   const handleSubmit = () => {
//     if (!allAnswered) return;
//     const segment = calculateSegment(answers);
//     onSubmit?.({ segment, answers });
//   };

//   return (
//     <div className="w-full max-w-3xl mx-auto space-y-8">
//       {/* =========================
//           설문 선택 스타일
//           - 선택 시 #00c7a9
//           - 브라우저 노란색 제거
//       // ========================= */}
//       <style>{`
//         .survey-option{
//           border: 1px solid rgba(0,0,0,0.12);
//           background: #ffffff;
//           border-radius: 16px;
//           padding: 16px;
//           cursor: pointer;
//           transition: all .15s ease;
//         }
//         .survey-option:hover{
//           border-color: rgba(0,199,169,0.45);
//           box-shadow: 0 6px 18px rgba(0,199,169,0.12);
//         }
//         .survey-option.is-selected{
//           border-color: #00c7a9;
//           background: rgba(0,199,169,0.10);
//           box-shadow: 0 8px 20px rgba(0,199,169,0.18);
//         }
//         .survey-option:focus,
//         .survey-option:focus-visible,
//         .survey-option:active{
//           outline: none !important;
//           box-shadow: none !important;
//         }
//       `}</style>

//       {surveyQuestions.map((q) => (
//         <section key={q.id} className="space-y-3">
//           <h2 className="text-base font-semibold text-foreground">
//             {q.id}. {q.question}
//           </h2>

//           <div className="grid gap-3">
//             {q.options.map((opt) => {
//               const selected = answers[q.id] === opt.type;

//               return (
//                 <button
//                   key={opt.type}
//                   type="button"
//                   className={cn(
//                     "survey-option w-full text-left",
//                     selected && "is-selected"
//                   )}
//                   onClick={() => pick(q.id, opt.type)}
//                 >
//                   <div className="font-semibold text-foreground">
//                     {opt.label}
//                   </div>
//                   <div className="mt-1 text-sm text-muted-foreground">
//                     {opt.description}
//                   </div>
//                 </button>
//               );
//             })}
//           </div>
//         </section>
//       ))}

//       <div className="pt-2">
//         <Button
//           size="lg"
//           className={cn(
//             "w-full",
//             allAnswered
//               ? "bg-[#00c7a9] text-white hover:bg-[#00b79b]"
//               : "opacity-50 cursor-not-allowed"
//           )}
//           disabled={!allAnswered}
//           onClick={handleSubmit}
//         >
//           {submitLabel}
//         </Button>

//         {!allAnswered && (
//           <p className="mt-2 text-xs text-muted-foreground text-center">
//             모든 문항에 응답해야 제출할 수 있어요. ({answeredCount}/{total})
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }
