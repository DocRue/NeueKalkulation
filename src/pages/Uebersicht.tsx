import { useMemo, useState } from 'react';
import { Info, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { useInvest, AnalyseInput } from '@/context/InvestContext';
import { NumberInput } from '@/components/NumberInput';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { fmtEur, fmtPct, formatEuroInput, parseNum } from '@/utils/format';
import {
  calculateDerivedValue,
  calculateOverview,
  OverviewField,
  OverviewValues,
  OVERVIEW_DEFAULTS,
} from '@/utils/overview';

const FIELD_LABELS: Record<OverviewField, string> = {
  kaufpreis: 'Kaufpreis',
  mietpreis: 'Nettomiete',
  wohnflaeche: 'Wohnfläche',
};

const FIELD_UNITS: Record<OverviewField, string> = {
  kaufpreis: '€',
  mietpreis: '€/m² / Monat',
  wohnflaeche: 'm²',
};

const FIELD_RANGES: Record<OverviewField, { min: number; max: number; step: number }> = {
  kaufpreis: { min: 50000, max: 2000000, step: 5000 },
  mietpreis: { min: 1, max: 30, step: 0.25 },
  wohnflaeche: { min: 20, max: 500, step: 1 },
};

function formatDerivedValue(field: OverviewField, value: number): string {
  if (value <= 0) return '';
  if (field === 'mietpreis') return value.toFixed(2).replace('.', ',');
  return Math.round(value).toString();
}

function valueForSlider(field: OverviewField, value: number): number {
  const range = FIELD_RANGES[field];
  if (value <= 0) return range.min;
  return Math.min(range.max, Math.max(range.min, value));
}

function cashflowTone(value: number): string {
  if (value > 0) return 'text-emerald-600 dark:text-emerald-400';
  if (value < 0) return 'text-red-600 dark:text-red-400';
  return 'text-muted-foreground';
}

function SliderField({
  field,
  value,
  disabled,
  onTextChange,
  onSliderChange,
}: {
  field: OverviewField;
  value: string;
  disabled: boolean;
  onTextChange: (value: string) => void;
  onSliderChange: (value: string) => void;
}) {
  const range = FIELD_RANGES[field];
  const numericValue = parseNum(value);
  const displayValue = field === 'kaufpreis' ? formatEuroInput(value) : value;

  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <Label htmlFor={`overview-${field}`} className="text-sm font-semibold">
          {FIELD_LABELS[field]}
        </Label>
        <span className="text-xs text-muted-foreground">{FIELD_UNITS[field]}</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <input
          id={`overview-slider-${field}`}
          type="range"
          min={range.min}
          max={range.max}
          step={range.step}
          value={valueForSlider(field, numericValue)}
          disabled={disabled}
          onChange={event => onSliderChange(event.target.value)}
          className="h-2 min-w-0 flex-1 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`${FIELD_LABELS[field]} Schieberegler`}
        />
        <Input
          id={`overview-${field}`}
          type="text"
          inputMode="decimal"
          value={displayValue}
          disabled={disabled}
          onChange={event => onTextChange(event.target.value)}
          onBlur={event => {
            if (field === 'kaufpreis') onTextChange(formatEuroInput(event.target.value));
          }}
          className="w-32 text-right tabular-nums"
          aria-label={`${FIELD_LABELS[field]} Eingabe`}
        />
      </div>
      {disabled && (
        <p className="mt-2 text-xs text-primary">
          Wird automatisch aus den beiden anderen Werten berechnet.
        </p>
      )}
    </div>
  );
}

export default function Uebersicht() {
  const { input, setInput } = useInvest();
  const initialDerivedField = !parseNum(input.kaufpreis)
    ? 'kaufpreis'
    : !parseNum(input.mietpreis)
      ? 'mietpreis'
      : !parseNum(input.wohnflaeche)
        ? 'wohnflaeche'
        : 'mietpreis';
  const [derivedField, setDerivedField] = useState<OverviewField>(initialDerivedField);

  const values = useMemo<OverviewValues>(() => ({
    kaufpreis: parseNum(input.kaufpreis),
    mietpreis: parseNum(input.mietpreis),
    wohnflaeche: parseNum(input.wohnflaeche),
  }), [input.kaufpreis, input.mietpreis, input.wohnflaeche]);

  const result = useMemo(
    () => calculateOverview(values),
    [values],
  );

  const updateValues = (field: OverviewField, rawValue: string) => {
    setInput(previous => {
      const next = {
        ...previous,
        [field]: rawValue,
      } as AnalyseInput;
      const nextValues: OverviewValues = {
        kaufpreis: parseNum(next.kaufpreis),
        mietpreis: parseNum(next.mietpreis),
        wohnflaeche: parseNum(next.wohnflaeche),
      };
      const derivedValue = calculateDerivedValue(derivedField, nextValues);
      return {
        ...next,
        [derivedField]: formatDerivedValue(derivedField, derivedValue),
      };
    });
  };

  const selectDerivedField = (field: OverviewField) => {
    setDerivedField(field);
    setInput(previous => {
      const currentValues: OverviewValues = {
        kaufpreis: parseNum(previous.kaufpreis),
        mietpreis: parseNum(previous.mietpreis),
        wohnflaeche: parseNum(previous.wohnflaeche),
      };
      return {
        ...previous,
        [field]: formatDerivedValue(field, calculateDerivedValue(field, currentValues)),
      };
    });
  };

  const fieldValue = (field: OverviewField) => input[field];

  return (
    <div className="flex flex-col gap-6 fade-in-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Übersicht</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Finde den Kaufpreis, die Nettomiete oder die Wohnfläche, bei der sich das Objekt ohne Eigenkapital selbst trägt.
        </p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <SlidersHorizontal className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-semibold">Zwei Werte festlegen, den dritten berechnen</p>
              <p className="text-sm text-muted-foreground">
                Ändere einen der beiden festen Werte per Schieberegler oder Zahleneingabe.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="overview-derived-field" className="whitespace-nowrap text-sm">
              Automatisch berechnen:
            </Label>
            <select
              id="overview-derived-field"
              value={derivedField}
              onChange={event => selectDerivedField(event.target.value as OverviewField)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm"
            >
              {(Object.keys(FIELD_LABELS) as OverviewField[]).map(field => (
                <option key={field} value={field}>{FIELD_LABELS[field]}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {(Object.keys(FIELD_LABELS) as OverviewField[]).map(field => (
          <SliderField
            key={field}
            field={field}
            value={fieldValue(field)}
            disabled={field === derivedField}
            onTextChange={value => updateValues(field, value)}
            onSliderChange={value => updateValues(field, value)}
          />
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-primary" />
            Ergebnis ohne Eigenkapital
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Monatlicher Cashflow</p>
              <p className={`mt-1 text-xl font-bold ${cashflowTone(result.monatlicherCashflow)}`}>
                {result.gesamtinvestition > 0 && result.wohnflaeche > 0 ? fmtEur(result.monatlicherCashflow) : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Bruttorendite</p>
              <p className="mt-1 text-xl font-bold">
                {result.bruttorendite > 0 ? fmtPct(result.bruttorendite) : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Rendite auf Gesamtinvestition</p>
              <p className="mt-1 text-xl font-bold">
                {result.renditeAufGesamtinvestition > 0 ? fmtPct(result.renditeAufGesamtinvestition) : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Finanzierungsrate</p>
              <p className="mt-1 text-xl font-bold">
                {fmtPct(OVERVIEW_DEFAULTS.zinssatzPct + OVERVIEW_DEFAULTS.tilgungssatzPct)}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-2 border-t pt-4 text-sm md:grid-cols-3">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Break-Even-Nettomiete</span>
              <strong>{result.breakEvenMietpreis > 0 ? `${result.breakEvenMietpreis.toFixed(2).replace('.', ',')} €/m²` : '—'}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Break-Even-Kaufpreis</span>
              <strong>{result.breakEvenKaufpreis > 0 ? fmtEur(result.breakEvenKaufpreis) : '—'}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Break-Even-Wohnfläche</span>
              <strong>{result.breakEvenWohnflaeche > 0 ? `${result.breakEvenWohnflaeche.toFixed(1).replace('.', ',')} m²` : '—'}</strong>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Grundlage: 12 % Nebenkosten, 4 % Zins und 2 % Tilgung. Der Cashflow berücksichtigt Kaufpreis plus Nebenkosten und setzt 0 € Eigenkapital voraus.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}