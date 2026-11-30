import { useInvest, calcAll, AnalyseInput } from '@/context/InvestContext';
import { NumberInput } from '@/components/NumberInput';
import { fmtEur, fmtPct, parseNum } from '@/utils/format';
import { rateRendite, RenditeGrade } from '@/utils/renditeRating';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info } from 'lucide-react';

/* ─── Szenario-Berechnung ─────────────────────────────────────── */

interface SzenarioData {
  titel: string;
  untertitel: string;
  wohnflaeche: number;
  gesamtinvestition: number;
  fremdkapital: number;
  monatsrate: number;
  monatsmiete: number;
  jahresmiete: number;
  cashflow: number;
  bruttorendite: number;
  kaufpreisfaktor: number;
  investitionProQm: number;
  breakEvenMiete: number;
  ertragswert: number;
  // Marktwert-basierte Felder
  kpProQm: number;          // eingegebener €/m²
  verkaufswert: number;     // kpProQm × wohnflaeche
  wertsteigerung: number;   // verkaufswert − gesamtinvestition
}

function calcSzenario(
  titel: string,
  untertitel: string,
  kaufpreis: number,
  gesamtinvestition: number,
  zinsPct: number,
  tilgPct: number,
  wf: number,
  mietpreis: number,
  markt: number,
  kpProQm: number,          // erwarteter Marktwert €/m²
): SzenarioData {
  const monatsrate = (gesamtinvestition * (zinsPct + tilgPct)) / 12;
  const monatsmiete = wf * mietpreis;
  const jahresmiete = monatsmiete * 12;
  const cashflow = monatsmiete - monatsrate;
  const bruttorendite = kaufpreis > 0 ? (jahresmiete / kaufpreis) * 100 : 0;
  const kaufpreisfaktor = jahresmiete > 0 ? kaufpreis / jahresmiete : 0;
  const breakEvenMiete = wf > 0 ? monatsrate / wf : 0;
  const ertragswert = markt > 0 ? jahresmiete / markt : 0;
  const investitionProQm = gesamtinvestition > 0 && wf > 0 ? gesamtinvestition / wf : 0;
  const verkaufswert = kpProQm > 0 && wf > 0 ? kpProQm * wf : 0;
  const wertsteigerung = verkaufswert > 0 ? verkaufswert - gesamtinvestition : 0;
  return {
    titel, untertitel,
    wohnflaeche: wf, gesamtinvestition, fremdkapital: gesamtinvestition,
    monatsrate, monatsmiete, jahresmiete, cashflow,
    bruttorendite, kaufpreisfaktor, investitionProQm, breakEvenMiete, ertragswert,
    kpProQm, verkaufswert, wertsteigerung,
  };
}

/* ─── Farbhelfer ──────────────────────────────────────────────── */

type Ampel = 'positive' | 'warning' | 'negative';

function ampelCashflow(cf: number): Ampel {
  if (cf > 50) return 'positive';
  if (cf >= -200) return 'warning';
  return 'negative';
}

// Cashflow-Kartenrahmen & Badge
const borderCls: Record<Ampel, string> = {
  positive: 'border-[hsl(142,60%,78%)] dark:border-[hsl(142,55%,28%)]',
  warning:  'border-[hsl(38,90%,75%)]  dark:border-[hsl(38,75%,28%)]',
  negative: 'border-[hsl(0,70%,80%)]   dark:border-[hsl(0,65%,28%)]',
};
const badgeCls: Record<Ampel, string> = {
  positive: 'bg-[hsl(142,60%,93%)] text-[hsl(142,60%,30%)] border-[hsl(142,60%,78%)] dark:bg-[hsl(142,55%,13%)] dark:text-[hsl(142,55%,55%)] dark:border-[hsl(142,55%,28%)]',
  warning:  'bg-[hsl(38,90%,93%)]  text-[hsl(38,80%,32%)]  border-[hsl(38,90%,75%)]  dark:bg-[hsl(38,75%,13%)]  dark:text-[hsl(38,85%,58%)]  dark:border-[hsl(38,75%,28%)]',
  negative: 'bg-[hsl(0,70%,93%)]   text-[hsl(0,65%,40%)]   border-[hsl(0,70%,80%)]   dark:bg-[hsl(0,65%,13%)]   dark:text-[hsl(0,65%,62%)]  dark:border-[hsl(0,65%,28%)]',
};
const cfValueCls: Record<Ampel, string> = {
  positive: 'text-[hsl(142,60%,35%)] dark:text-[hsl(142,55%,52%)]',
  warning:  'text-[hsl(38,80%,35%)]  dark:text-[hsl(38,85%,55%)]',
  negative: 'text-[hsl(0,65%,45%)]   dark:text-[hsl(0,65%,60%)]',
};

// Rendite-Farben (6 Stufen, passend zu ResultCard)
const renditeCls: Record<RenditeGrade, string> = {
  schlecht:  'text-[hsl(0,80%,42%)]   dark:text-[hsl(0,75%,58%)]',
  niedrig:   'text-[hsl(18,85%,42%)]  dark:text-[hsl(18,80%,58%)]',
  ok:        'text-[hsl(42,90%,36%)]  dark:text-[hsl(42,85%,52%)]',
  gut:       'text-[hsl(100,55%,32%)] dark:text-[hsl(100,50%,50%)]',
  sehrgut:   'text-[hsl(142,60%,32%)] dark:text-[hsl(142,55%,48%)]',
  excellent: 'text-[hsl(165,70%,28%)] dark:text-[hsl(165,65%,46%)]',
};
const renditeBgCls: Record<RenditeGrade, string> = {
  schlecht:  'bg-[hsl(0,80%,96%)]   border-[hsl(0,80%,85%)]   dark:bg-[hsl(0,75%,13%)]   dark:border-[hsl(0,75%,26%)]',
  niedrig:   'bg-[hsl(18,85%,96%)]  border-[hsl(18,85%,85%)]  dark:bg-[hsl(18,80%,13%)]  dark:border-[hsl(18,80%,26%)]',
  ok:        'bg-[hsl(42,90%,95%)]  border-[hsl(42,90%,85%)]  dark:bg-[hsl(42,85%,13%)]  dark:border-[hsl(42,85%,26%)]',
  gut:       'bg-[hsl(100,55%,95%)] border-[hsl(100,55%,85%)] dark:bg-[hsl(100,50%,12%)] dark:border-[hsl(100,50%,26%)]',
  sehrgut:   'bg-[hsl(142,60%,95%)] border-[hsl(142,60%,85%)] dark:bg-[hsl(142,55%,12%)] dark:border-[hsl(142,55%,26%)]',
  excellent: 'bg-[hsl(165,70%,94%)] border-[hsl(165,70%,83%)] dark:bg-[hsl(165,65%,11%)] dark:border-[hsl(165,65%,26%)]',
};

/* ─── Szenario-Karte ──────────────────────────────────────────── */

function Row({ label, value, cfHighlight }: { label: string; value: string; cfHighlight?: Ampel }) {
  return (
    <div className="flex justify-between items-baseline gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold tabular-nums ${cfHighlight ? cfValueCls[cfHighlight] : ''}`}>{value}</span>
    </div>
  );
}

function SzenarioKarte({ s }: { s: SzenarioData }) {
  const ampCF  = ampelCashflow(s.cashflow);
  const renRat = rateRendite(s.bruttorendite);

  const benoetigtMehrPct = s.cashflow < 0 && s.breakEvenMiete > 0 && s.monatsmiete > 0
    ? ((s.breakEvenMiete - (s.monatsmiete / s.wohnflaeche)) / (s.monatsmiete / s.wohnflaeche)) * 100
    : null;

  return (
    <Card className={`flex flex-col border-2 ${borderCls[ampCF]}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold">{s.titel}</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{s.untertitel}</p>
          </div>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full border whitespace-nowrap ${badgeCls[ampCF]}`}>
            {ampCF === 'positive' ? 'Positiv' : ampCF === 'warning' ? 'Knapp' : 'Negativ'}
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 flex-1">

        {/* Cashflow – prominent */}
        <div className="rounded-lg p-3 bg-muted/40 text-center">
          <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Cashflow / Monat</div>
          <div className={`text-3xl font-bold ${cfValueCls[ampCF]}`}>{fmtEur(s.cashflow)}</div>
        </div>

        {/* Bruttorendite – 6-stufige Bewertung */}
        <div className={`rounded-lg p-3 text-center border ${s.bruttorendite > 0 ? renditeBgCls[renRat.grade] : 'bg-muted/20 border-muted'}`}>
          <div className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Bruttorendite</div>
          <div className={`text-2xl font-bold ${s.bruttorendite > 0 ? renditeCls[renRat.grade] : 'text-muted-foreground'}`}>
            {s.bruttorendite > 0 ? fmtPct(s.bruttorendite) : '—'}
          </div>
          {s.bruttorendite > 0 && (
            <div className={`text-xs font-semibold mt-0.5 ${renditeCls[renRat.grade]}`}>{renRat.label}</div>
          )}
        </div>

        {/* Kennzahlen */}
        <div className="space-y-2 pt-1">
          <Row label="Wohnfläche"       value={s.wohnflaeche > 0 ? `${s.wohnflaeche} m²` : '—'} />
          <Row label="Monatsmiete"      value={fmtEur(s.monatsmiete)} />
          <Row label="Jahresmiete"      value={fmtEur(s.jahresmiete)} />
          <Row label="Monatliche Rate"  value={fmtEur(s.monatsrate)} />
          <Row label="Gesamtinvestition" value={fmtEur(s.gesamtinvestition)} />
           <Row
             label="Investition / m²"
             value={s.investitionProQm > 0 ? `${fmtEur(s.investitionProQm).replace(' €', '')} €/m²` : '—'}
           />
          <Row label="Kaufpreisfaktor"  value={s.kaufpreisfaktor > 0 ? s.kaufpreisfaktor.toFixed(1) + 'x' : '—'} />
          <div className="border-t pt-2 mt-1 space-y-2">
            <Row label="Break-Even-Miete"
              value={s.breakEvenMiete > 0 ? `${fmtEur(s.breakEvenMiete).replace(' €','')} €/m²` : '—'}
              cfHighlight={s.cashflow < 0 ? 'negative' : undefined}
            />
            {s.ertragswert > 0 && (
              <Row label="Ertragswert (Marktrendite)" value={fmtEur(s.ertragswert)} />
            )}
            {benoetigtMehrPct !== null && benoetigtMehrPct > 0 && (
              <Row
                label="Benötigte Mieterhöhung"
                value={`+${benoetigtMehrPct.toFixed(1).replace('.', ',')} %`}
                cfHighlight="warning"
              />
            )}
          </div>

          {/* Verkehrswert-Block (nur wenn Kaufpreis/m² eingegeben) */}
          {s.verkaufswert > 0 && (
            <div className="border-t pt-3 mt-1 space-y-2">
              <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Marktwert ({s.kpProQm.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €/m²)
              </div>
              <Row label="Verkehrswert" value={fmtEur(s.verkaufswert)} />
              <Row
                label="Wertsteigerung vs. Investition"
                value={(s.wertsteigerung >= 0 ? '+' : '') + fmtEur(s.wertsteigerung)}
                cfHighlight={s.wertsteigerung > 0 ? 'positive' : s.wertsteigerung < 0 ? 'negative' : undefined}
              />
              {s.wohnflaeche > 0 && (
                <Row
                  label="Rendite auf Investition"
                  value={s.gesamtinvestition > 0
                    ? (s.wertsteigerung >= 0 ? '+' : '') + fmtPct((s.wertsteigerung / s.gesamtinvestition) * 100)
                    : '—'}
                  cfHighlight={s.wertsteigerung > 0 ? 'positive' : s.wertsteigerung < 0 ? 'negative' : undefined}
                />
              )}
            </div>
          )}

        </div>
      </CardContent>
    </Card>
  );
}

/* ─── Hauptseite ──────────────────────────────────────────────── */

export default function Szenarien() {
  const { input, setInput } = useInvest();

  const handleChange = (id: keyof AnalyseInput, value: string) => {
    setInput(prev => ({ ...prev, [id]: value }));
  };

  // Basiswerte aus Analyse
  const kp    = parseNum(input.kaufpreis);
  const nkPct = parseNum(input.nebenkosten) / 100;
  const renov = parseNum(input.renovierung);
  const dach  = parseNum(input.dachausbau);
  const kfw   = parseNum(input.kfwFoerderung);
  const zins  = parseNum(input.zinssatz) / 100;
  const tilg  = parseNum(input.tilgungssatz) / 100;
  const wf    = parseNum(input.wohnflaeche);
  const zf    = parseNum(input.zusatzflaecheDachausbau); // zusätzliche m² durch Ausbau

  // Mietpreise – alle drei unabhängig im Szenarien-Tab, Fallback auf Analyse-Mietpreis
  const mp    = parseNum(input.mietpreis);
  const mpS0  = parseNum(input.mietpreisAktuellSzen)    || mp;
  const mpR   = parseNum(input.mietpreisNachRenovierung) || mp;
  const mpA   = parseNum(input.mietpreisNachAusbau)     || mp;

  // Marktrendite (aus calcAll – basiert auf Kaufpreis + aktuelle Miete)
  const baseResults = calcAll(input);
  const markt = baseResults.marktrendite / 100; // als Dezimal

  // Marktwerte werden zentral aus Ist-Marktwert und Wertsteigerungen berechnet.
  const kpQmS0 = baseResults.marktwertProQmAktuell;
  const kpQmR  = baseResults.marktwertProQmNachRenovierung;
  const kpQmA  = baseResults.marktwertProQmNachAusbau;
  const autoMarktwertIst = kp > 0 && wf > 0 ? kp / wf : 0;
  const autoSteigerungRenovierung = wf > 0 ? renov / wf : 0;
  const autoSteigerungDachausbau = zf > 0 ? Math.max(0, dach - kfw) / zf : 0;

  // Investitionsstufen
  const nk         = kp * nkPct;
  const basisInvest = kp + nk;                      // Aktuell (Vollfinanzierung)
  const renovInvest = basisInvest + renov;           // + Renovierung
  const ausbauInvest = basisInvest + renov + dach - kfw; // + Dachausbau - KfW

  const wfAusbau = wf + zf; // Gesamtfläche nach Ausbau

  const s0 = calcSzenario(
    'Aktuell',
    `${wf > 0 ? wf + ' m²' : '—'} · ${mpS0 > 0 ? mpS0.toFixed(2).replace('.', ',') + ' €/m²' : '—'}`,
    kp, basisInvest, zins, tilg, wf, mpS0, markt, kpQmS0,
  );
  const s1 = calcSzenario(
    'Nach Renovierung',
    `${wf > 0 ? wf + ' m²' : '—'} · ${mpR > 0 ? mpR.toFixed(2).replace('.', ',') + ' €/m²' : '—'} · +${fmtEur(renov)}`,
    kp, renovInvest, zins, tilg, wf, mpR, markt, kpQmR,
  );
  const s2 = calcSzenario(
    'Nach Dachausbau',
    `${wfAusbau > 0 ? wfAusbau + ' m²' : '—'} · ${mpA > 0 ? mpA.toFixed(2).replace('.', ',') + ' €/m²' : '—'} · +${fmtEur(dach - kfw)}`,
    kp, ausbauInvest, zins, tilg, wfAusbau, mpA, markt, kpQmA,
  );

  const keineEingabe = kp === 0 || wf === 0 || mp === 0;

  return (
    <div className="flex flex-col gap-6 fade-in-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Szenarien</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Vergleich: Aktuell · Nach Renovierung · Nach Dachausbau — Auswirkung auf Rendite &amp; Cashflow
        </p>
      </div>

      {/* Basiswerte aus Analyse */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="py-3 px-4">
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="text-muted-foreground">Aus Analyse:</span>
            </div>
            <span><span className="text-muted-foreground">Kaufpreis </span><strong>{kp > 0 ? fmtEur(kp) : '—'}</strong></span>
            <span><span className="text-muted-foreground">Zinssatz </span><strong>{parseNum(input.zinssatz).toFixed(2).replace('.', ',')} %</strong></span>
            <span><span className="text-muted-foreground">Tilgung </span><strong>{parseNum(input.tilgungssatz).toFixed(2).replace('.', ',')} %</strong></span>
            <span><span className="text-muted-foreground">Wohnfläche </span><strong>{wf > 0 ? wf + ' m²' : '—'}</strong></span>
            <span><span className="text-muted-foreground">Marktrendite </span><strong>{markt > 0 ? fmtPct(markt * 100) : '—'}</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* Eingaben für alle drei Szenarien */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Marktwertannahmen und automatisch berechnete Szenariowerte */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Marktwert &amp; Wertsteigerung je Szenario</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberInput
              id="kpProQmAktuell"
              label="Marktwert Ist-Zustand"
              suffix="€/m²"
              value={input.kpProQmAktuell || (autoMarktwertIst > 0 ? autoMarktwertIst.toFixed(0) : '')}
              onChange={handleChange}
              placeholder={wf > 0 && kp > 0 ? (kp / wf).toFixed(0) : '0'}
              helperText={
                baseResults.verkehrswertAktuell > 0
                  ? `${input.kpProQmAktuell ? 'Verkehrswert' : 'Automatisch aus Kaufpreis / Wohnfläche · Verkehrswert'}: ${fmtEur(baseResults.verkehrswertAktuell)}`
                  : undefined
              }
            />
            <NumberInput
              id="wertsteigerungRenovierungProQm"
              label="Wertsteigerung durch Renovierung"
              suffix="€/m²"
              value={input.wertsteigerungRenovierungProQm || (autoSteigerungRenovierung > 0 ? autoSteigerungRenovierung.toFixed(0) : '')}
              onChange={handleChange}
              placeholder="0"
              helperText={input.wertsteigerungRenovierungProQm ? 'Manueller Aufschlag je m²' : 'Automatisch: Renovierungskosten ÷ bestehende Wohnfläche'}
            />
            <NumberInput
              id="wertsteigerungDachausbauProQm"
              label="Wertsteigerung durch Dachausbau"
              suffix="€/m²"
              value={input.wertsteigerungDachausbauProQm || (autoSteigerungDachausbau > 0 ? autoSteigerungDachausbau.toFixed(0) : '')}
              onChange={handleChange}
              placeholder="0"
              helperText={input.wertsteigerungDachausbauProQm ? 'Manueller Wert je zusätzlichem m²' : 'Automatisch: Nettokosten Dachausbau ÷ Zusatzfläche'}
            />
            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-4">
              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted-foreground">Marktwert nach Renovierung</span>
                <span className="text-sm font-semibold text-right" data-testid="result-marktwert-nach-renovierung-pro-qm">
                  {kpQmR > 0 ? `${fmtEur(kpQmR).replace(' €', '')} €/m²` : '—'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted-foreground">Verkehrswert nach Renovierung</span>
                <span className="text-sm font-semibold text-right" data-testid="result-verkehrswert-nach-renovierung">
                  {baseResults.verkehrswertNachRenovierung > 0 ? fmtEur(baseResults.verkehrswertNachRenovierung) : '—'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted-foreground">Marktwert nach Dachausbau</span>
                <span className="text-sm font-semibold text-right" data-testid="result-marktwert-nach-dachausbau-pro-qm">
                  {kpQmA > 0 ? `${fmtEur(kpQmA).replace(' €', '')} €/m²` : '—'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted-foreground">Verkehrswert nach Dachausbau</span>
                <span className="text-sm font-semibold text-right" data-testid="result-verkehrswert-nach-dachausbau">
                  {baseResults.verkehrswertNachAusbau > 0 ? `${fmtEur(baseResults.verkehrswertNachAusbau)} (${wfAusbau} m²)` : '—'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mietpreise */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Mietpreise je Szenario</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NumberInput
              id="mietpreisAktuellSzen"
              label="Aktuell"
              suffix="€/m²"
              value={input.mietpreisAktuellSzen}
              onChange={handleChange}
              placeholder={mp > 0 ? mp.toFixed(2) : '0,00'}
              helperText={wf > 0 && mpS0 > 0 ? `${fmtEur(wf * mpS0)}/Monat` : undefined}
              testId="input-miete-aktuell"
            />
            <NumberInput
              id="mietpreisNachRenovierung"
              label="Nach Renovierung"
              suffix="€/m²"
              value={input.mietpreisNachRenovierung}
              onChange={handleChange}
              placeholder={mp > 0 ? mp.toFixed(2) : '0,00'}
              helperText={wf > 0 && mpR > 0 ? `${fmtEur(wf * mpR)}/Monat` : undefined}
              testId="input-miete-renovierung"
            />
            <NumberInput
              id="mietpreisNachAusbau"
              label="Nach Dachausbau"
              suffix="€/m²"
              value={input.mietpreisNachAusbau}
              onChange={handleChange}
              placeholder={mp > 0 ? mp.toFixed(2) : '0,00'}
              helperText={wfAusbau > 0 && mpA > 0 ? `${fmtEur(wfAusbau * mpA)}/Monat (${wfAusbau} m²)` : undefined}
              testId="input-miete-ausbau"
            />
          </CardContent>
        </Card>

        {/* Dachausbau-Zusatzfläche */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Dachausbau – Zusatzfläche</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberInput
              id="zusatzflaecheDachausbau"
              label="Zusätzliche Wohnfläche"
              suffix="m²"
              value={input.zusatzflaecheDachausbau}
              onChange={handleChange}
              helperText={wf > 0 && zf > 0 ? `Gesamt: ${wf + zf} m²` : undefined}
              testId="input-zusatzflaeche"
            />
            <div className="flex flex-col justify-end gap-1 text-sm text-muted-foreground pb-1">
              <div className="flex justify-between">
                <span>Bestehende Fläche</span>
                <span className="font-medium text-foreground">{wf > 0 ? wf + ' m²' : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span>Zuwachs Ausbau</span>
                <span className="font-medium text-foreground">{zf > 0 ? '+' + zf + ' m²' : '—'}</span>
              </div>
              <div className="flex justify-between border-t pt-1 font-semibold text-foreground">
                <span>Gesamtfläche</span>
                <span>{wf > 0 ? (wf + zf) + ' m²' : '—'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Automatisch berechnete Investitionsstufen */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Investition je Stufe</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Aktuell (KP + NK)</span>
              <span className="font-semibold">{kp > 0 ? fmtEur(basisInvest) : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Aktuell / m²</span>
              <span className="font-semibold">
                {baseResults.investitionProQmAktuell > 0
                  ? `${fmtEur(baseResults.investitionProQmAktuell).replace(' €', '')} €/m²`
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">+ Renovierung</span>
              <span className="font-semibold">{kp > 0 ? fmtEur(renovInvest) : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nach Renovierung / m²</span>
              <span className="font-semibold">
                {baseResults.investitionProQmNachRenovierung > 0
                  ? `${fmtEur(baseResults.investitionProQmNachRenovierung).replace(' €', '')} €/m²`
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between border-t pt-2 font-bold text-foreground">
              <span>+ Dachausbau (− KfW)</span>
              <span>{kp > 0 ? fmtEur(ausbauInvest) : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nach Dachausbau / m²</span>
              <span className="font-semibold">
                {baseResults.investitionProQmNachAusbau > 0
                  ? `${fmtEur(baseResults.investitionProQmNachAusbau).replace(' €', '')} €/m²`
                  : '—'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leer-Hinweis */}
      {keineEingabe && (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground text-sm">
          Kaufpreis, Wohnfläche und Mietpreis im Analyse-Tab eingeben, um den Vergleich zu sehen.
        </div>
      )}

      {/* Drei-Spalten-Vergleich */}
      {!keineEingabe && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" data-testid="szenario-grid">
          <SzenarioKarte s={s0} />
          <SzenarioKarte s={s1} />
          <SzenarioKarte s={s2} />
        </div>
      )}

      {!keineEingabe && (
        <p className="text-xs text-muted-foreground">
          Vollfinanzierung (0 € Eigenkapital). Bruttorendite bezogen auf Kaufpreis. Ertragswert = Jahresmiete ÷ Marktrendite.
          Steuerliche Effekte (AfA, Grenzsteuersatz) im Steuer-Tab.
        </p>
      )}
    </div>
  );
}
