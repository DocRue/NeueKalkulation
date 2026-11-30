/** Parst einen deutschen Eingabe-String (Tausenderpunkt, Dezimalkomma) zu einer Zahl.
 *  "1.200.000"  → 1200000
 *  "1.200,50"   → 1200.50
 *  "12,5"       → 12.5
 *  "1200"       → 1200
 */
export const parseNum = (s: string): number => {
  if (!s || s.trim() === '') return 0;
  // Deutsche Konvention: Punkt = Tausendertrenner, Komma = Dezimal
  const cleaned = s.trim()
    .replace(/\./g, '')    // alle Punkte entfernen (Tausendertrenner)
    .replace(',', '.')     // Dezimalkomma → Punkt
    .replace(/[^\d.-]/g, ''); // sonstige Zeichen entfernen
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
};

/** Formatiert eine Zahl als Euro-Betrag mit Tausenderpunkten, z.B. "1.234.567 €" */
export const fmtEur = (n: number): string => {
  if (!isFinite(n) || isNaN(n)) return '—';
  const rounded = Math.round(n);
  const sign = rounded < 0 ? '-' : '';
  const abs = Math.abs(rounded);
  return sign + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
};

/** Formatiert ein Eingabefeld für ganze Euro mit deutschem Tausenderpunkt. */
export const formatEuroInput = (value: string): string => {
  const n = parseNum(value);
  if (!value.trim() || n === 0) return value.trim() === '' ? '' : '0';
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/** Formatiert eine Zahl als Prozentwert, z.B. "4,50 %" */
export const fmtPct = (n: number, decimals = 2): string => {
  if (!isFinite(n) || isNaN(n)) return '—';
  return n.toFixed(decimals).replace('.', ',') + ' %';
};

/** Gibt eine lesbare Datumsangabe zurück */
export const fmtDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleDateString('de-DE', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  } catch {
    return '';
  }
};
