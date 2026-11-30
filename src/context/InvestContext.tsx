import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface AnalyseInput {
  kaufpreis: string;
  nebenkosten: string;       // % Standard: 12
  renovierung: string;       // €
  dachausbau: string;        // € (netto nach KfW)
  kfwFoerderung: string;     // €
  eigenkapital: string;
  zinssatz: string;          // % p.a.
  tilgungssatz: string;      // % p.a.
  wohnflaeche: string;       // m²
  mietpreis: string;         // €/m²/Monat
  afaSatz: string;           // % Standard: 2
  gebaeudewertAnteil: string; // % Standard: 80
  einkommenVorImmobilien: string; // €
  steuersatzPrivat: string;  // % Standard: 45
  steuersatzGmbH: string;    // % Standard: 15
  mietpreisAktuellSzen: string;      // €/m²/Monat – Szenario-Tab "Aktuell" (unabhängig von Analyse)
  mietpreisNachRenovierung: string;  // €/m²/Monat – Szenario-Tab
  mietpreisNachAusbau: string;       // €/m²/Monat – Szenario-Tab
  zusatzflaecheDachausbau: string;   // m² Zuwachs durch Dachausbau – Szenario-Tab
  kpProQmAktuell: string;            // €/m² erwarteter Marktwert – Ist-Zustand
  kpProQmNachRenovierung: string;    // €/m² erwarteter Marktwert – nach Renovierung
  kpProQmNachAusbau: string;         // €/m² erwarteter Marktwert – nach Dachausbau
  wertsteigerungRenovierungProQm: string; // €/m² Wertsteigerung durch Renovierung
  wertsteigerungDachausbauProQm: string;  // €/m² Wertsteigerung durch Dachausbau
}

export const DEFAULTS: AnalyseInput = {
  kaufpreis: '', nebenkosten: '12', renovierung: '0', dachausbau: '0',
  kfwFoerderung: '0', eigenkapital: '', zinssatz: '4', tilgungssatz: '2',
  wohnflaeche: '', mietpreis: '', afaSatz: '2', gebaeudewertAnteil: '80',
  einkommenVorImmobilien: '73000', steuersatzPrivat: '45', steuersatzGmbH: '15',
  mietpreisAktuellSzen: '', mietpreisNachRenovierung: '', mietpreisNachAusbau: '', zusatzflaecheDachausbau: '',
  kpProQmAktuell: '', kpProQmNachRenovierung: '', kpProQmNachAusbau: '',
  wertsteigerungRenovierungProQm: '', wertsteigerungDachausbauProQm: '',
};

export interface Property {
  id: string; name: string; input: AnalyseInput; savedAt: string;
}

export interface CalcResult {
  nebenkosten: number; gesamtinvestition: number; fremdkapital: number;
  eigenkapitalQuote: number; ltvQuote: number;
  jahresmiete: number; kaufpreisProQm: number;
  wohnflaecheNachAusbau: number;
  marktwertProQmAktuell: number;
  marktwertProQmNachRenovierung: number;
  marktwertProQmNachAusbau: number;
  verkehrswertAktuell: number;
  verkehrswertNachRenovierung: number;
  verkehrswertNachAusbau: number;
  investitionProQmAktuell: number;
  investitionProQmNachRenovierung: number;
  investitionProQmNachAusbau: number;
  breakEvenKaufpreis: number;
  bruttorendite: number; kaufpreisfaktor: number;
  annuitaetPA: number; zinsanteilPA: number; monatsrate: number;
  cashflowVorEKPA: number; eigenkapitalrendite: number; monatlichUeberschussVorSteuer: number;
  afaBasis: number; afaPA: number; steuerlichesErgebnis: number;
  steuerersparnis1: number; monatlichNachSteuer1: number;
  bewertung1: string; bewertungColor1: 'positive' | 'warning' | 'negative';
  steuerersparnis2: number; monatlichNachSteuer2: number;
  bewertung2: string; bewertungColor2: 'positive' | 'warning' | 'negative';
  marktrendite: number;
  ertragswert: number; wertsteigerung: number;
  minBruttorendite: number; minMietpreis: number; renditeLuecke: number;
}

function parseNum(s: string): number {
  if (!s || s.trim() === '') return 0;
  // Deutsche Konvention: Punkt = Tausendertrenner, Komma = Dezimal
  const cleaned = s.trim()
    .replace(/\./g, '')
    .replace(',', '.')
    .replace(/[^\d.-]/g, '');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

function hasInputValue(s?: string): boolean {
  return typeof s === 'string' && s.trim() !== '';
}

function getBewertung(monatlichNachSteuer: number, ekRendite: number) {
  if (ekRendite >= 10 && monatlichNachSteuer >= 0) return { text: 'Sehr gut – prüfen', color: 'positive' as const };
  if (ekRendite >= 5 && monatlichNachSteuer >= -100) return { text: 'Sinnvoll', color: 'positive' as const };
  if (monatlichNachSteuer < -300 || ekRendite < -5) return { text: 'Nicht sinnvoll', color: 'negative' as const };
  return { text: 'Rendite zu niedrig', color: 'warning' as const };
}

export function calcAll(i: AnalyseInput): CalcResult {
  const kp = parseNum(i.kaufpreis);
  const nkPct = parseNum(i.nebenkosten) / 100;
  const renov = parseNum(i.renovierung);
  const dach = parseNum(i.dachausbau);
  const kfw = parseNum(i.kfwFoerderung);
  const ek = parseNum(i.eigenkapital);
  const zinsPct = parseNum(i.zinssatz) / 100;
  const tilgPct = parseNum(i.tilgungssatz) / 100;
  const wf = parseNum(i.wohnflaeche);
  const zf = parseNum(i.zusatzflaecheDachausbau);
  const mp = parseNum(i.mietpreis);
  const afaPct = parseNum(i.afaSatz) / 100;
  const gebAnteil = parseNum(i.gebaeudewertAnteil) / 100;
  const stPrivat = parseNum(i.steuersatzPrivat) / 100;
  const stGmbH = parseNum(i.steuersatzGmbH) / 100;

  const nebenkosten = kp * nkPct;
  const gesamtinvestition = kp + nebenkosten + renov + dach - kfw;
  const renovierungsInvestition = kp + nebenkosten + renov;
  const wohnflaecheNachAusbau = wf + zf;
  const fremdkapital = Math.max(0, gesamtinvestition - ek);
  const eigenkapitalQuote = gesamtinvestition > 0 ? (ek / gesamtinvestition) * 100 : 0;
  const ltvQuote = 100 - eigenkapitalQuote;
  const jahresmiete = wf * mp * 12;
  const kaufpreisProQm = wf > 0 ? kp / wf : 0;
  // Neue Eingaben sind Wertsteigerungen je m². Die alten Marktwertfelder
  // dienen nur als Rückfall für bereits gespeicherte Objekte.
  const automatischeRenovierungssteigerungProQm = wf > 0 ? renov / wf : 0;
  const automatischeAusbausteigerungProQm = zf > 0
    ? Math.max(0, dach - kfw) / zf
    : 0;
  const renovierungssteigerungProQm = hasInputValue(i.wertsteigerungRenovierungProQm)
    ? parseNum(i.wertsteigerungRenovierungProQm)
    : automatischeRenovierungssteigerungProQm;
  const ausbausteigerungProQm = hasInputValue(i.wertsteigerungDachausbauProQm)
    ? parseNum(i.wertsteigerungDachausbauProQm)
    : automatischeAusbausteigerungProQm;
  const marktwertProQmAktuell = hasInputValue(i.kpProQmAktuell)
    ? parseNum(i.kpProQmAktuell)
    : kaufpreisProQm;
  const legacyMarktwertNachRenovierung = parseNum(i.kpProQmNachRenovierung);
  const legacyMarktwertNachAusbau = parseNum(i.kpProQmNachAusbau);
  const marktwertProQmNachRenovierung = wf > 0 && marktwertProQmAktuell > 0
    ? hasInputValue(i.wertsteigerungRenovierungProQm)
      ? marktwertProQmAktuell + renovierungssteigerungProQm
      : hasInputValue(i.kpProQmAktuell) && legacyMarktwertNachRenovierung > 0
        ? legacyMarktwertNachRenovierung
        : marktwertProQmAktuell + renovierungssteigerungProQm
    : 0;
  const marktwertProQmNachAusbau = wohnflaecheNachAusbau > 0 && marktwertProQmAktuell > 0
    ? hasInputValue(i.wertsteigerungDachausbauProQm) || hasInputValue(i.wertsteigerungRenovierungProQm)
      ? (marktwertProQmAktuell * wf
        + renovierungssteigerungProQm * wf
        + ausbausteigerungProQm * Math.max(0, zf)) / wohnflaecheNachAusbau
      : hasInputValue(i.kpProQmAktuell) && legacyMarktwertNachAusbau > 0
        ? legacyMarktwertNachAusbau
        : (marktwertProQmAktuell * wf
          + renovierungssteigerungProQm * wf
          + ausbausteigerungProQm * Math.max(0, zf)) / wohnflaecheNachAusbau
    : 0;
  const verkehrswertAktuell = marktwertProQmAktuell > 0 && wf > 0
    ? marktwertProQmAktuell * wf
    : 0;
  const verkehrswertNachRenovierung = marktwertProQmNachRenovierung > 0 && wf > 0
    ? marktwertProQmNachRenovierung * wf
    : 0;
  const verkehrswertNachAusbau = marktwertProQmNachAusbau > 0 && wohnflaecheNachAusbau > 0
    ? marktwertProQmNachAusbau * wohnflaecheNachAusbau
    : 0;
  const investitionProQmAktuell = kp > 0 && wf > 0 ? (kp + nebenkosten) / wf : 0;
  const investitionProQmNachRenovierung = renovierungsInvestition > 0 && wf > 0
    ? renovierungsInvestition / wf
    : 0;
  const investitionProQmNachAusbau = gesamtinvestition > 0 && wohnflaecheNachAusbau > 0
    ? gesamtinvestition / wohnflaecheNachAusbau
    : 0;
  const bruttorendite = kp > 0 ? (jahresmiete / kp) * 100 : 0;
  // Marktrendite = Kapitalisierungszinssatz beim Kauf (nur Kaufpreis, ohne Renovierung/Ausbau)
  const markt = kp > 0 && jahresmiete > 0 ? jahresmiete / kp : 0;
  const kaufpreisfaktor = jahresmiete > 0 ? kp / jahresmiete : 0;
  const annuitaetPA = fremdkapital * (zinsPct + tilgPct);
  const zinsanteilPA = fremdkapital * zinsPct;
  const monatsrate = annuitaetPA / 12;
  const cashflowVorEKPA = jahresmiete - annuitaetPA;
  const eigenkapitalrendite = ek > 0 ? (cashflowVorEKPA / ek) * 100 : 0;
  const monatlichUeberschussVorSteuer = cashflowVorEKPA / 12;
  const afaBasis = (kp + nebenkosten) * gebAnteil;
  const afaPA = afaBasis * afaPct;
  const steuerlichesErgebnis = jahresmiete - zinsanteilPA - afaPA;
  const steuerersparnis1 = -(steuerlichesErgebnis * stPrivat);
  const monatlichNachSteuer1 = monatlichUeberschussVorSteuer + steuerersparnis1 / 12;
  const b1 = getBewertung(monatlichNachSteuer1, eigenkapitalrendite);
  const steuerersparnis2 = -(steuerlichesErgebnis * stGmbH);
  const monatlichNachSteuer2 = monatlichUeberschussVorSteuer + steuerersparnis2 / 12;
  const b2 = getBewertung(monatlichNachSteuer2, eigenkapitalrendite);
  const ertragswert = markt > 0 ? jahresmiete / markt : 0;
  const wertsteigerung = ertragswert - (kp + nebenkosten);
  const minBruttorendite = kp > 0 ? (annuitaetPA / kp) * 100 : 0;
  const minMietpreis = wf > 0 ? annuitaetPA / (wf * 12) : 0;
  const renditeLuecke = bruttorendite - minBruttorendite;
  const finanzierungsSatz = zinsPct + tilgPct;
  const breakEvenKaufpreis = finanzierungsSatz > 0 && jahresmiete > 0
    ? Math.max(0, (jahresmiete / finanzierungsSatz + ek - renov - dach + kfw) / (1 + nkPct))
    : 0;

  return {
    nebenkosten, gesamtinvestition, fremdkapital, eigenkapitalQuote, ltvQuote,
    jahresmiete, kaufpreisProQm, wohnflaecheNachAusbau,
    marktwertProQmAktuell, marktwertProQmNachRenovierung, marktwertProQmNachAusbau,
    verkehrswertAktuell, verkehrswertNachRenovierung, verkehrswertNachAusbau,
    investitionProQmAktuell, investitionProQmNachRenovierung, investitionProQmNachAusbau,
    breakEvenKaufpreis, bruttorendite, kaufpreisfaktor,
    annuitaetPA, zinsanteilPA, monatsrate,
    cashflowVorEKPA, eigenkapitalrendite, monatlichUeberschussVorSteuer,
    afaBasis, afaPA, steuerlichesErgebnis,
    steuerersparnis1, monatlichNachSteuer1, bewertung1: b1.text, bewertungColor1: b1.color,
    steuerersparnis2, monatlichNachSteuer2, bewertung2: b2.text, bewertungColor2: b2.color,
    marktrendite: markt * 100,
    ertragswert, wertsteigerung, minBruttorendite, minMietpreis, renditeLuecke,
  };
}

const STORAGE_KEY = 'invest_v2_properties';
const DRAFT_STORAGE_KEY = 'invest_v2_draft';

function loadDraft(): AnalyseInput {
  if (typeof window === 'undefined') return DEFAULTS;
  try {
    const data = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!data) return DEFAULTS;
    const parsed = JSON.parse(data);
    return parsed && typeof parsed === 'object'
      ? { ...DEFAULTS, ...parsed }
      : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

interface InvestContextValue {
  input: AnalyseInput; setInput: React.Dispatch<React.SetStateAction<AnalyseInput>>;
  resetInput: () => void;
  properties: Property[];
  saveProperty: (name: string) => void;
  deleteProperty: (id: string) => void;
  loadProperty: (p: Property) => void;
}

const InvestContext = createContext<InvestContextValue | null>(null);

export function InvestProvider({ children }: { children: React.ReactNode }) {
  const [input, setInput] = useState<AnalyseInput>(loadDraft);
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) setProperties(JSON.parse(data));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(input));
    } catch {}
  }, [input]);

  const persist = useCallback((list: Property[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setProperties(list);
  }, []);

  const saveProperty = useCallback((name: string) => {
    const entry: Property = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 9),
      name, input: { ...input }, savedAt: new Date().toISOString(),
    };
    persist([entry, ...properties]);
  }, [input, properties, persist]);

  const deleteProperty = useCallback((id: string) => {
    persist(properties.filter(p => p.id !== id));
  }, [properties, persist]);

  const resetInput = useCallback(() => {
    setInput(DEFAULTS);
  }, []);
  const loadProperty = useCallback((p: Property) => setInput(p.input), []);

  return (
    <InvestContext.Provider value={{ input, setInput, resetInput, properties, saveProperty, deleteProperty, loadProperty }}>
      {children}
    </InvestContext.Provider>
  );
}

export function useInvest() {
  const ctx = useContext(InvestContext);
  if (!ctx) throw new Error('useInvest must be used within InvestProvider');
  return ctx;
}
