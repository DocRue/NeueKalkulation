import { ReactNode } from 'react';
import type { RenditeGrade } from '@/utils/renditeRating';

type HighlightBase = 'positive' | 'negative' | 'warning' | 'neutral';
export type Highlight = HighlightBase | RenditeGrade;

interface ResultCardProps {
  label: string;
  value: string | ReactNode;
  highlight?: Highlight;
  testId?: string;
}

const colorMap: Record<Highlight, string> = {
  // Allgemein
  positive: 'text-[hsl(142,60%,38%)] dark:text-[hsl(142,55%,50%)] bg-[hsl(142,60%,95%)] dark:bg-[hsl(142,55%,15%)] border-[hsl(142,60%,85%)] dark:border-[hsl(142,55%,25%)]',
  negative: 'text-[hsl(0,70%,50%)] dark:text-[hsl(0,65%,60%)] bg-[hsl(0,70%,95%)] dark:bg-[hsl(0,65%,15%)] border-[hsl(0,70%,85%)] dark:border-[hsl(0,65%,25%)]',
  warning:  'text-[hsl(38,90%,40%)] dark:text-[hsl(38,85%,55%)] bg-[hsl(38,90%,95%)] dark:bg-[hsl(38,85%,15%)] border-[hsl(38,90%,85%)] dark:border-[hsl(38,85%,25%)]',
  neutral:  'text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
  // Rendite-Stufen
  schlecht:  'text-[hsl(0,80%,42%)]   dark:text-[hsl(0,75%,58%)]   bg-[hsl(0,80%,96%)]   dark:bg-[hsl(0,75%,13%)]   border-[hsl(0,80%,82%)]   dark:border-[hsl(0,75%,26%)]',
  niedrig:   'text-[hsl(18,85%,42%)]  dark:text-[hsl(18,80%,58%)]  bg-[hsl(18,85%,96%)]  dark:bg-[hsl(18,80%,13%)]  border-[hsl(18,85%,82%)]  dark:border-[hsl(18,80%,26%)]',
  ok:        'text-[hsl(42,90%,36%)]  dark:text-[hsl(42,85%,52%)]  bg-[hsl(42,90%,95%)]  dark:bg-[hsl(42,85%,13%)]  border-[hsl(42,90%,82%)]  dark:border-[hsl(42,85%,26%)]',
  gut:       'text-[hsl(100,55%,32%)] dark:text-[hsl(100,50%,50%)] bg-[hsl(100,55%,95%)] dark:bg-[hsl(100,50%,12%)] border-[hsl(100,55%,82%)] dark:border-[hsl(100,50%,26%)]',
  sehrgut:   'text-[hsl(142,60%,32%)] dark:text-[hsl(142,55%,48%)] bg-[hsl(142,60%,95%)] dark:bg-[hsl(142,55%,12%)] border-[hsl(142,60%,82%)] dark:border-[hsl(142,55%,26%)]',
  excellent: 'text-[hsl(165,70%,28%)] dark:text-[hsl(165,65%,46%)] bg-[hsl(165,70%,94%)] dark:bg-[hsl(165,65%,11%)] border-[hsl(165,70%,80%)] dark:border-[hsl(165,65%,26%)]',
};

const textMap: Record<Highlight, string> = {
  positive:  'text-[hsl(142,60%,38%)] dark:text-[hsl(142,55%,50%)]',
  negative:  'text-[hsl(0,70%,50%)]   dark:text-[hsl(0,65%,60%)]',
  warning:   'text-[hsl(38,90%,40%)]  dark:text-[hsl(38,85%,55%)]',
  neutral:   'text-slate-900 dark:text-slate-100',
  schlecht:  'text-[hsl(0,80%,42%)]   dark:text-[hsl(0,75%,58%)]',
  niedrig:   'text-[hsl(18,85%,42%)]  dark:text-[hsl(18,80%,58%)]',
  ok:        'text-[hsl(42,90%,36%)]  dark:text-[hsl(42,85%,52%)]',
  gut:       'text-[hsl(100,55%,32%)] dark:text-[hsl(100,50%,50%)]',
  sehrgut:   'text-[hsl(142,60%,32%)] dark:text-[hsl(142,55%,48%)]',
  excellent: 'text-[hsl(165,70%,28%)] dark:text-[hsl(165,65%,46%)]',
};

export function ResultCard({ label, value, highlight = 'neutral', testId }: ResultCardProps) {
  return (
    <div
      className={`flex flex-col justify-between p-4 rounded-xl border shadow-sm ${colorMap[highlight]}`}
      data-testid={testId}
    >
      <span className={`text-xs font-medium uppercase tracking-wider mb-1 ${highlight === 'neutral' ? 'text-slate-500 dark:text-slate-400' : ''}`}>
        {label}
      </span>
      <span className={`text-xl font-bold truncate ${textMap[highlight]}`}>
        {value}
      </span>
    </div>
  );
}
