import { useInvest } from '@/context/InvestContext';
import { fmtEur, fmtPct, fmtDate } from '@/utils/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { calcAll } from '@/context/InvestContext';
import { Trash2, Upload, Building2 } from 'lucide-react';
import { useLocation } from 'wouter';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';

export default function Objekte() {
  const { properties, loadProperty, deleteProperty } = useInvest();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLoad = (p: any) => {
    loadProperty(p);
    setLocation('/');
    toast({ title: 'Objekt geladen', description: `"${p.name}" wurde in die Analyse geladen.` });
  };

  if (properties.length === 0) {
    return (
      <div className="flex flex-col gap-6 fade-in-up">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Gespeicherte Objekte</h1>
        <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground bg-card border rounded-xl shadow-sm">
          <Building2 className="h-16 w-16 mb-4 opacity-20" />
          <h2 className="text-lg font-semibold text-foreground">Keine Objekte gespeichert</h2>
          <p className="max-w-sm mt-2 text-sm">
            Speichere deine Berechnungen im "Analyse"-Tab, um sie hier später wieder abzurufen.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => setLocation('/')}>
            Zurück zur Analyse
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 fade-in-up">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Gespeicherte Objekte</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {properties.map(p => {
          const results = calcAll(p.input);
          return (
            <Card key={p.id} className="flex flex-col hover-elevate transition-shadow" data-testid={`card-property-${p.id}`}>
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl line-clamp-1">{p.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">Gespeichert am {fmtDate(p.savedAt)}</p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive" data-testid={`btn-delete-${p.id}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Objekt löschen?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Möchtest du das Objekt "{p.name}" wirklich unwiderruflich löschen?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                        <AlertDialogAction onClick={() => {
                          deleteProperty(p.id);
                          toast({ title: 'Objekt gelöscht', variant: 'destructive' });
                        }}>
                          Löschen
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 py-4 flex-1">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Kaufpreis</p>
                  <p className="font-bold">{fmtEur(parseFloat(p.input.kaufpreis || '0'))}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Bruttorendite</p>
                  <p className={`font-bold ${results.bruttorendite >= 4 ? 'text-[hsl(142,60%,38%)] dark:text-[hsl(142,55%,50%)]' : results.bruttorendite > 0 ? 'text-[hsl(38,90%,40%)] dark:text-[hsl(38,85%,55%)]' : ''}`}>
                    {fmtPct(results.bruttorendite)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">EK-Rendite</p>
                  <p className={`font-bold ${results.eigenkapitalrendite >= 10 ? 'text-[hsl(142,60%,38%)] dark:text-[hsl(142,55%,50%)]' : results.eigenkapitalrendite < 0 ? 'text-[hsl(0,70%,50%)] dark:text-[hsl(0,65%,60%)]' : ''}`}>
                    {fmtPct(results.eigenkapitalrendite)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Cashflow</p>
                  <p className={`font-bold ${results.monatlichUeberschussVorSteuer > 0 ? 'text-[hsl(142,60%,38%)] dark:text-[hsl(142,55%,50%)]' : results.monatlichUeberschussVorSteuer < 0 ? 'text-[hsl(0,70%,50%)] dark:text-[hsl(0,65%,60%)]' : ''}`}>
                    {fmtEur(results.monatlichUeberschussVorSteuer)}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="pt-0 pb-4 border-t border-border/50 mt-auto px-4 pt-4">
                <Button className="w-full" onClick={() => handleLoad(p)} data-testid={`btn-load-${p.id}`}>
                  <Upload className="h-4 w-4 mr-2" />
                  In Analyse laden
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
