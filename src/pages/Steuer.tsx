import { useInvest, calcAll, AnalyseInput } from '@/context/InvestContext';
import { NumberInput } from '@/components/NumberInput';
import { ResultCard } from '@/components/ResultCard';
import { fmtEur, fmtPct, parseNum } from '@/utils/format';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function Steuer() {
  const { input, setInput } = useInvest();
  
  const handleInputChange = (id: keyof AnalyseInput, value: string) => {
    setInput(prev => ({ ...prev, [id]: value }));
  };

  const results = calcAll(input);

  const getHighlightColor = (colorCode: string) => {
    return colorCode as 'positive' | 'negative' | 'warning' | 'neutral';
  };

  return (
    <div className="flex flex-col gap-6 fade-in-up">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Steuer & Szenarien</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Column */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Parameter</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <NumberInput id="afaSatz" label="AfA-Satz" suffix="%" value={input.afaSatz} onChange={handleInputChange} />
                <NumberInput id="gebaeudewertAnteil" label="Gebäudeanteil" suffix="%" value={input.gebaeudewertAnteil} onChange={handleInputChange} />
              </div>
              <NumberInput id="einkommenVorImmobilien" label="Einkommen vor Immobilien" suffix="€" value={input.einkommenVorImmobilien} onChange={handleInputChange} />
              <div className="grid grid-cols-2 gap-4">
                <NumberInput id="steuersatzPrivat" label="Steuersatz Privat" suffix="%" value={input.steuersatzPrivat} onChange={handleInputChange} />
                <NumberInput id="steuersatzGmbH" label="Steuersatz vv GmbH" suffix="%" value={input.steuersatzGmbH} onChange={handleInputChange} />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">
                  Marktrendite (Ertragswert)
                </label>
                <div className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">
                    {results.bruttorendite > 0
                      ? 'Aus Kaufpreis + Miete berechnet'
                      : 'Kaufpreis & Miete eingeben'}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {results.bruttorendite > 0 ? fmtPct(results.marktrendite) : '—'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  = Jahresmiete ÷ Kaufpreis
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Steuerliches Ergebnis</CardTitle>
              <CardDescription>Basis für Steuerberechnung</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b pb-2">
                <span className="text-slate-500">Jahresmiete</span>
                <span className="font-medium">{fmtEur(results.jahresmiete)}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b pb-2">
                <span className="text-slate-500">Zinsanteil 1. Jahr</span>
                <span className="font-medium text-destructive">-{fmtEur(results.zinsanteilPA)}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b pb-2">
                <span className="text-slate-500">AfA ({input.afaSatz}%)</span>
                <span className="font-medium text-destructive">-{fmtEur(results.afaPA)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold pt-2">
                <span>Steuerliches Ergebnis</span>
                <span className={results.steuerlichesErgebnis < 0 ? 'text-destructive' : 'text-primary'}>
                  {fmtEur(results.steuerlichesErgebnis)}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                AfA-Basis: {fmtEur(results.afaBasis)} (inkl. NK)
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Break-Even (Kostendeckung)</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <ResultCard label="Min. Mietpreis" value={`${fmtEur(results.minMietpreis).replace(' €', '')} €/m²`} testId="result-min-miete" />
              <ResultCard 
                label="Rendite-Lücke" 
                value={fmtPct(results.renditeLuecke)} 
                highlight={results.renditeLuecke >= 0 ? 'positive' : 'negative'}
                testId="result-renditeluecke"
              />
            </CardContent>
          </Card>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Szenario 1: Privat */}
            <Card className="border-t-4 border-t-primary">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Privatvermögen</CardTitle>
                <CardDescription>Steuersatz: {input.steuersatzPrivat}%</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ResultCard 
                  label="Steuerersparnis / -last (p.a.)" 
                  value={fmtEur(results.steuerersparnis1)} 
                  highlight={results.steuerersparnis1 > 0 ? 'positive' : results.steuerersparnis1 < 0 ? 'negative' : 'neutral'}
                  testId="result-steuer1"
                />
                <ResultCard 
                  label="Monatlich nach Steuer" 
                  value={fmtEur(results.monatlichNachSteuer1)} 
                  highlight={results.monatlichNachSteuer1 > 0 ? 'positive' : results.monatlichNachSteuer1 < 0 ? 'negative' : 'neutral'}
                  testId="result-monatlich1"
                />
                <div className="pt-2">
                  <span className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Bewertung</span>
                  <div className={`text-center py-2 px-4 rounded-md font-bold text-sm bg-card border ${
                    results.bewertungColor1 === 'positive' ? 'text-[hsl(142,60%,38%)] dark:text-[hsl(142,55%,50%)] border-[hsl(142,60%,85%)] dark:border-[hsl(142,55%,25%)] bg-[hsl(142,60%,95%)] dark:bg-[hsl(142,55%,15%)]' : 
                    results.bewertungColor1 === 'negative' ? 'text-[hsl(0,70%,50%)] dark:text-[hsl(0,65%,60%)] border-[hsl(0,70%,85%)] dark:border-[hsl(0,65%,25%)] bg-[hsl(0,70%,95%)] dark:bg-[hsl(0,65%,15%)]' : 
                    'text-[hsl(38,90%,40%)] dark:text-[hsl(38,85%,55%)] border-[hsl(38,90%,85%)] dark:border-[hsl(38,85%,25%)] bg-[hsl(38,90%,95%)] dark:bg-[hsl(38,85%,15%)]'
                  }`}>
                    {results.bewertung1}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Szenario 2: GmbH */}
            <Card className="border-t-4 border-t-slate-800 dark:border-t-slate-300">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">vv GmbH</CardTitle>
                <CardDescription>Steuersatz: {input.steuersatzGmbH}%</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ResultCard 
                  label="Steuerersparnis / -last (p.a.)" 
                  value={fmtEur(results.steuerersparnis2)} 
                  highlight={results.steuerersparnis2 > 0 ? 'positive' : results.steuerersparnis2 < 0 ? 'negative' : 'neutral'}
                  testId="result-steuer2"
                />
                <ResultCard 
                  label="Monatlich nach Steuer" 
                  value={fmtEur(results.monatlichNachSteuer2)} 
                  highlight={results.monatlichNachSteuer2 > 0 ? 'positive' : results.monatlichNachSteuer2 < 0 ? 'negative' : 'neutral'}
                  testId="result-monatlich2"
                />
                <div className="pt-2">
                  <span className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Bewertung</span>
                  <div className={`text-center py-2 px-4 rounded-md font-bold text-sm bg-card border ${
                    results.bewertungColor2 === 'positive' ? 'text-[hsl(142,60%,38%)] dark:text-[hsl(142,55%,50%)] border-[hsl(142,60%,85%)] dark:border-[hsl(142,55%,25%)] bg-[hsl(142,60%,95%)] dark:bg-[hsl(142,55%,15%)]' : 
                    results.bewertungColor2 === 'negative' ? 'text-[hsl(0,70%,50%)] dark:text-[hsl(0,65%,60%)] border-[hsl(0,70%,85%)] dark:border-[hsl(0,65%,25%)] bg-[hsl(0,70%,95%)] dark:bg-[hsl(0,65%,15%)]' : 
                    'text-[hsl(38,90%,40%)] dark:text-[hsl(38,85%,55%)] border-[hsl(38,90%,85%)] dark:border-[hsl(38,85%,25%)] bg-[hsl(38,90%,95%)] dark:bg-[hsl(38,85%,15%)]'
                  }`}>
                    {results.bewertung2}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Ertragswert & Wertsteigerung</CardTitle>
              <CardDescription>
                Marktrendite: {results.marktrendite > 0 ? fmtPct(results.marktrendite) : '—'}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ResultCard label="Ertragswert" value={fmtEur(results.ertragswert)} testId="result-ertragswert" />
              <ResultCard 
                label="Wertsteigerung (vs Kaufpreis+NK)" 
                value={fmtEur(results.wertsteigerung)} 
                highlight={results.wertsteigerung > 0 ? 'positive' : results.wertsteigerung < 0 ? 'negative' : 'neutral'}
                testId="result-wertsteigerung"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
