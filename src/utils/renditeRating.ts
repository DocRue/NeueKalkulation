/**
 * Einheitliche Rendite-Bewertung für alle Seiten.
 *
 * Stufen:
 *  ≤ 0 %        → schlecht
 *  > 0 – 2 %   → niedrig
 *  > 2 – 4 %   → ok
 *  > 4 – 6 %   → gut
 *  > 6 – 8 %   → sehrgut
 *  > 8 %        → excellent
 */
export type RenditeGrade =
  | 'schlecht'
  | 'niedrig'
  | 'ok'
  | 'gut'
  | 'sehrgut'
  | 'excellent';

export interface RenditeRating {
  grade: RenditeGrade;
  label: string;
}

export function rateRendite(pct: number): RenditeRating {
  if (pct <= 0)  return { grade: 'schlecht',  label: 'Schlecht'  };
  if (pct <= 2)  return { grade: 'niedrig',   label: 'Niedrig'   };
  if (pct <= 4)  return { grade: 'ok',        label: 'OK'        };
  if (pct <= 6)  return { grade: 'gut',       label: 'Gut'       };
  if (pct <= 8)  return { grade: 'sehrgut',   label: 'Sehr gut'  };
  return           { grade: 'excellent',  label: 'Excellent' };
}
