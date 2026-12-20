export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface SubIndicatorScoreInput {
  readonly subIndikatorId: string;
  readonly bobot: number;
  readonly skor: number;
}

export interface IndicatorGroupInput {
  readonly indikatorId: string;
  readonly bobot: number;
  readonly subIndikators: readonly SubIndicatorScoreInput[];
}

export interface RubricSummaryResult {
  readonly nilaiAkhir: number;
  readonly grade: LetterGrade;
  readonly skalaLima: number;
  readonly klasifikasi: string;
  readonly perIndikator: ReadonlyArray<{
    readonly indikatorId: string;
    readonly score100: number;
    readonly weightedContribution: number;
  }>;
}

export const RUBRIC_SCALE_ITEMS = [
  { skor: 1, label: 'Butuh Perbaikan', deskripsi: 'Butuh perbaikan mendasar' },
  { skor: 2, label: 'Cukup', deskripsi: 'Memenuhi kriteria minimal' },
  { skor: 3, label: 'Baik', deskripsi: 'Memenuhi standar kompetensi' },
  { skor: 4, label: 'Sangat Baik', deskripsi: 'Melampaui standar kompetensi' },
  { skor: 5, label: 'Sangat Memuaskan', deskripsi: 'Menunjukkan keunggulan luar biasa' },
] as const;

export function calculateLetterGrade(score100: number): LetterGrade {
  if (score100 >= 90) return 'A';
  if (score100 >= 80) return 'B';
  if (score100 >= 70) return 'C';
  if (score100 >= 60) return 'D';
  return 'E';
}

export function classifyScaleFive(avgScaleFive: number): string {
  if (avgScaleFive >= 4.6) return 'Sangat Memuaskan';
  if (avgScaleFive >= 3.6) return 'Sangat Baik';
  if (avgScaleFive >= 2.5) return 'Cukup';
  return 'Butuh Perbaikan';
}

export function validateWeightsSumTo100(weights: readonly number[]): boolean {
  if (weights.length === 0) return false;
  const total = weights.reduce((acc, w) => acc + w, 0);
  return Math.abs(total - 100) < 0.01;
}

/**
 * Weighted rubric formula matching LMS PBL academic rules:
 * subScore100 = (skor / maxSkor) * 100
 * indikatorScore = sum(subScore100 * sub.bobot) / sum(sub.bobot)
 * projectScore = sum(indikatorScore * ind.bobot) / sum(ind.bobot)
 */
export function calculateWeightedProjectScore(
  groups: readonly IndicatorGroupInput[],
  maxSkor = 5
): RubricSummaryResult {
  if (groups.length === 0 || maxSkor <= 0) {
    return {
      nilaiAkhir: 0,
      grade: 'E',
      skalaLima: 0,
      klasifikasi: classifyScaleFive(0),
      perIndikator: [],
    };
  }

  const totalIndikatorWeight = groups.reduce((sum, g) => sum + Math.max(g.bobot, 0), 0);

  const perIndikator = groups.map((group) => {
    const totalSubWeight = group.subIndikators.reduce(
      (sum, s) => sum + Math.max(s.bobot, 0),
      0
    );

    const score100 =
      totalSubWeight > 0
        ? group.subIndikators.reduce((sum, sub) => {
            const clamped = Math.min(Math.max(sub.skor, 0), maxSkor);
            const normalized = (clamped / maxSkor) * 100;
            return sum + normalized * sub.bobot;
          }, 0) / totalSubWeight
        : 0;

    const weightedContribution =
      totalIndikatorWeight > 0 ? (score100 * group.bobot) / totalIndikatorWeight : 0;

    return {
      indikatorId: group.indikatorId,
      score100: Math.round(score100 * 100) / 100,
      weightedContribution: Math.round(weightedContribution * 100) / 100,
    };
  });

  const rawTotal = perIndikator.reduce((sum, item) => sum + item.weightedContribution, 0);
  const nilaiAkhir = Math.round(rawTotal * 100) / 100;
  const skalaLima = Math.round((nilaiAkhir / 20) * 100) / 100;

  return {
    nilaiAkhir,
    grade: calculateLetterGrade(nilaiAkhir),
    skalaLima,
    klasifikasi: classifyScaleFive(skalaLima),
    perIndikator,
  };
}
