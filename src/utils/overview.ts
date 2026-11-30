export type OverviewField = 'kaufpreis' | 'mietpreis' | 'wohnflaeche';

export interface OverviewValues {
  kaufpreis: number;
  mietpreis: number;
  wohnflaeche: number;
}

export interface OverviewResult extends OverviewValues {
  nebenkosten: number;
  gesamtinvestition: number;
  jahresmiete: number;
  annuitaetPA: number;
  monatlicherCashflow: number;
  bruttorendite: number;
  renditeAufGesamtinvestition: number;
  breakEvenMietpreis: number;
  breakEvenKaufpreis: number;
  breakEvenWohnflaeche: number;
}

export const OVERVIEW_DEFAULTS = {
  nebenkostenPct: 12,
  zinssatzPct: 4,
  tilgungssatzPct: 2,
};

export function calculateDerivedValue(
  field: OverviewField,
  values: OverviewValues,
  settings = OVERVIEW_DEFAULTS,
): number {
  const finanzierungsSatz = (settings.zinssatzPct + settings.tilgungssatzPct) / 100;
  const nebenkostenFaktor = 1 + settings.nebenkostenPct / 100;

  if (finanzierungsSatz <= 0) return 0;

  if (field === 'kaufpreis') {
    return values.mietpreis > 0 && values.wohnflaeche > 0
      ? (values.mietpreis * values.wohnflaeche * 12) / finanzierungsSatz / nebenkostenFaktor
      : 0;
  }

  if (field === 'mietpreis') {
    return values.kaufpreis > 0 && values.wohnflaeche > 0
      ? (values.kaufpreis * nebenkostenFaktor * finanzierungsSatz) / (values.wohnflaeche * 12)
      : 0;
  }

  return values.kaufpreis > 0 && values.mietpreis > 0
    ? (values.kaufpreis * nebenkostenFaktor * finanzierungsSatz) / (values.mietpreis * 12)
    : 0;
}

export function calculateOverview(
  values: OverviewValues,
  settings = OVERVIEW_DEFAULTS,
): OverviewResult {
  const nebenkosten = values.kaufpreis * settings.nebenkostenPct / 100;
  const gesamtinvestition = values.kaufpreis + nebenkosten;
  const jahresmiete = values.mietpreis * values.wohnflaeche * 12;
  const finanzierungsSatz = (settings.zinssatzPct + settings.tilgungssatzPct) / 100;
  const annuitaetPA = gesamtinvestition * finanzierungsSatz;
  const monatlicherCashflow = (jahresmiete - annuitaetPA) / 12;
  const bruttorendite = values.kaufpreis > 0 ? (jahresmiete / values.kaufpreis) * 100 : 0;
  const renditeAufGesamtinvestition = gesamtinvestition > 0
    ? (jahresmiete / gesamtinvestition) * 100
    : 0;

  return {
    ...values,
    nebenkosten,
    gesamtinvestition,
    jahresmiete,
    annuitaetPA,
    monatlicherCashflow,
    bruttorendite,
    renditeAufGesamtinvestition,
    breakEvenMietpreis: calculateDerivedValue('mietpreis', values, settings),
    breakEvenKaufpreis: calculateDerivedValue('kaufpreis', values, settings),
    breakEvenWohnflaeche: calculateDerivedValue('wohnflaeche', values, settings),
  };
}