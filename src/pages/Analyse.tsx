import { useState } from 'react';
import { useInvest, calcAll, AnalyseInput } from '@/context/InvestContext';
import { NumberInput } from '@/components/NumberInput';
import { ResultCard } from '@/components/ResultCard';
import { fmtEur, fmtPct, parseNum } from '@/utils/format';
import { rateRendite } from '@/utils/renditeRating';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

/** Zeigt formatierten €-Betrag als Hilfstext, wenn Wert > 0 */
function eurHelper(val: string): string | undefined {
  const n = parseNum(val);
  return n > 0 ? fmtEur(n) : undefined;
}

export default function Analyse() {
  const { input, setInput, resetInput, saveProperty } = useInvest();
  const [saveName, setSaveName] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (id: keyof AnalyseInput, value: string) => {
    setInput(prev => ({ ...prev, [id]: value }));
  };

  const results = calcAll(input);

  // Berechnete Hilfs-Anzeigen
  const wf = parseNum(input.wohnflaeche);
  const mp = parseNum(input.mietpreis);
  const monatsmieteGesamt = wf > 0 && mp > 0 ? wf * mp : 0;
  const jahresmieteGesamt = monatsmieteGesamt * 12;

  const handleSave = () => {
    if (!saveName.trim()) {
      toast({ title: 'Bitte einen Namen eingeben.', variant: 'destructive' });
      return;
    }
    saveProperty(saveName.trim());
    setSaveName('');
    setDialogOpen(false);
    toast({ title: 'Objekt gespeichert.', description: `"${saveName.trim()}" wurde erfolgreich gespeichert.` });
  };

  return (
    <div className="flex flex-col gap-6 fade-in-up">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Analyse</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={resetInput} data-testid="button-reset">
            <RotateCcw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Neues Projekt</span>
          </Button>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-open-save">
                <Save className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Speichern</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Objekt speichern</DialogTitle>
                <DialogDescription>
                  Vergib einen Namen, damit du diese Berechnung später wieder öffnen kannst.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input
                    id="name"
                    value={saveName}
                    onChange={e => setSaveName(e.target.value)}
                    className="col-span-3"
                    placeholder="z.B. ETW München"
                    autoFocus
                    data-testid="input-save-name"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Abbrechen</Button>
                <Button onClick={handleSave} data-testid="button-save">Speichern</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Column */}
        <div className="lg:col-span-7 space-y-6">

          {/* Kaufobjekt */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Kaufobjekt</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="kaufpreis"
                label="Kaufpreis"
                suffix="€"
                value={input.kaufpreis}
                onChange={handleInputChange}
                helperText={eurHelper(input.kaufpreis)}
              />
              <NumberInput
                id="nebenkosten"
                label="Nebenkosten"
                suffix="%"
                value={input.nebenkosten}
                onChange={handleInputChange}
                helperText={
                  parseNum(input.kaufpreis) > 0 && parseNum(input.nebenkosten) > 0
                    ? fmtEur(parseNum(input.kaufpreis) * parseNum(input.nebenkosten) / 100)
                    : undefined
                }
              />
              <NumberInput
                id="renovierung"
                label="Renovierung bis 160 €/m²"
                suffix="€"
                value={input.renovierung}
                onChange={handleInputChange}
                helperText={eurHelper(input.renovierung)}
              />
              <NumberInput
                id="dachausbau"
                label="Dachausbau bis 2500 €/m²"
                suffix="€"
                value={input.dachausbau}
                onChange={handleInputChange}
                helperText={eurHelper(input.dachausbau)}
              />
              <NumberInput
                id="zusatzflaecheDachausbau"
                label="Zusatzfläche Dachausbau"
                suffix="m²"
                value={input.zusatzflaecheDachausbau}
                onChange={handleInputChange}
                helperText={
                  parseNum(input.wohnflaeche) > 0 && parseNum(input.zusatzflaecheDachausbau) > 0
                    ? `Gesamt: ${parseNum(input.wohnflaeche) + parseNum(input.zusatzflaecheDachausbau)} m²`
                    : undefined
                }
              />
              <NumberInput
                id="kfwFoerderung"
                label="KfW-Förderung"
                suffix="€"
                value={input.kfwFoerderung}
                onChange={handleInputChange}
                helperText={eurHelper(input.kfwFoerderung)}
              />
            </CardContent>
          </Card>

          {/* Eigenkapital & Finanzierung */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Eigenkapital & Finanzierung</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="eigenkapital"
                label="Eigenkapital"
                suffix="€"
                value={input.eigenkapital}
                onChange={handleInputChange}
                helperText={eurHelper(input.eigenkapital)}
              />
              <NumberInput
                id="zinssatz"
                label="Zinssatz (p.a.)"
                suffix="%"
                value={input.zinssatz}
                onChange={handleInputChange}
              />
              <NumberInput
                id="tilgungssatz"
                label="Tilgungssatz (p.a.)"
                suffix="%"
                value={input.tilgungssatz}
                onChange={handleInputChange}
              />
            </CardContent>
          </Card>

          {/* Mieteinnahmen */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Mieteinnahmen</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="wohnflaeche"
                label="Wohnfläche"
                suffix="m²"
                value={input.wohnflaeche}
                onChange={handleInputChange}
              />
              <NumberInput
                id="mietpreis"
                label="Mietpreis kalt"
                suffix="€/m²"
                value={input.mietpreis}
                onChange={handleInputChange}
                helperText={
                  monatsmieteGesamt > 0
                    ? `${fmtEur(monatsmieteGesamt)}/Monat · ${fmtEur(jahresmieteGesamt)}/Jahr`
                    : undefined
                }
              />
            </CardContent>
          </Card>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-5 sticky top-20">
          <Card className="bg-slate-50/50 dark:bg-slate-900/50 border-primary/10">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Ergebnisse</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <ResultCard
                  label="Bruttorendite"
                  value={fmtPct(results.bruttorendite)}
                  highlight={results.bruttorendite > 0 ? rateRendite(results.bruttorendite).grade : 'neutral'}
                  testId="result-bruttorendite"
                />
                <ResultCard
                  label="EK-Rendite"
                  value={fmtPct(results.eigenkapitalrendite)}
                  highlight={results.eigenkapitalrendite >= 10 ? 'positive' : results.eigenkapitalrendite < 0 ? 'negative' : 'neutral'}
                  testId="result-ek-rendite"
                />
                <ResultCard label="Monatliche Rate" value={fmtEur(results.monatsrate)} testId="result-monatsrate" />
                <ResultCard
                  label="Cashflow / Monat"
                  value={fmtEur(results.monatlichUeberschussVorSteuer)}
                  highlight={results.monatlichUeberschussVorSteuer > 0 ? 'positive' : results.monatlichUeberschussVorSteuer < 0 ? 'negative' : 'neutral'}
                  testId="result-cashflow"
                />
                <ResultCard
                  label="Kaufpreisfaktor"
                  value={results.kaufpreisfaktor > 0 ? results.kaufpreisfaktor.toFixed(1) + 'x' : '—'}
                  testId="result-faktor"
                />
                <ResultCard
                  label="Kaufpreis / m²"
                  value={results.kaufpreisProQm > 0 ? `${fmtEur(results.kaufpreisProQm).replace(' €', '')} €/m²` : '—'}
                  testId="result-kaufpreis-pro-qm"
                />
                <ResultCard
                  label="Break-Even-Kaufpreis"
                  value={results.breakEvenKaufpreis > 0 ? fmtEur(results.breakEvenKaufpreis) : '—'}
                  testId="result-break-even-kaufpreis"
                />
                <ResultCard label="Gesamtinvestition" value={fmtEur(results.gesamtinvestition)} testId="result-investition" />
                <ResultCard label="Fremdkapital" value={fmtEur(results.fremdkapital)} testId="result-fremdkapital" />
                <ResultCard label="Jahresmiete" value={fmtEur(results.jahresmiete)} testId="result-jahresmiete" />
                <ResultCard label="EK-Quote" value={fmtPct(results.eigenkapitalQuote)} testId="result-ek-quote" />
                <ResultCard label="LTV" value={fmtPct(results.ltvQuote)} testId="result-ltv" />
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Break-Even-Kaufpreis: Bei diesem Kaufpreis decken die laufenden Mieteinnahmen
                Zins und Tilgung der benötigten Finanzierung genau.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
