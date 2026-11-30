import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AnalyseInput } from '@/context/InvestContext';
import { formatEuroInput } from '@/utils/format';

interface NumberInputProps {
  id: keyof AnalyseInput;
  label: string;
  value: string;
  onChange: (id: keyof AnalyseInput, value: string) => void;
  suffix?: string;
  placeholder?: string;
  testId?: string;
  /** Optionaler Hilfstext unter dem Feld, z.B. berechneter €-Betrag */
  helperText?: string;
}

export function NumberInput({
  id, label, value, onChange, suffix, placeholder, testId, helperText,
}: NumberInputProps) {
  const displayValue = id === 'kaufpreis' ? formatEuroInput(value) : value;

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type="text"
          inputMode="decimal"
          value={displayValue}
          onChange={e => onChange(id, e.target.value)}
          onBlur={e => {
            if (id === 'kaufpreis') onChange(id, formatEuroInput(e.target.value));
          }}
          placeholder={placeholder || '0'}
          className="pr-14 text-right tabular-nums"
          data-testid={testId || `input-${id}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none select-none">
            {suffix}
          </span>
        )}
      </div>
      {helperText && (
        <span className="text-xs text-muted-foreground pl-1">{helperText}</span>
      )}
    </div>
  );
}
