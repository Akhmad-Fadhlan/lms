import { describe, expect, it } from 'vitest';
import {
  calculateLetterGrade,
  calculateWeightedProjectScore,
  classifyScaleFive,
  validateWeightsSumTo100,
} from '@/services/grading.service';

describe('grading.service', () => {
  it('calculates exact letter grades at boundary thresholds', () => {
    expect(calculateLetterGrade(100)).toBe('A');
    expect(calculateLetterGrade(90)).toBe('A');
    expect(calculateLetterGrade(89.9)).toBe('B');
    expect(calculateLetterGrade(80)).toBe('B');
    expect(calculateLetterGrade(70)).toBe('C');
    expect(calculateLetterGrade(60)).toBe('D');
    expect(calculateLetterGrade(59.9)).toBe('E');
  });

  it('classifies scale-5 averages accurately for Rapor Digital', () => {
    expect(classifyScaleFive(4.8)).toBe('Sangat Memuaskan');
    expect(classifyScaleFive(4.6)).toBe('Sangat Memuaskan');
    expect(classifyScaleFive(4.0)).toBe('Sangat Baik');
    expect(classifyScaleFive(3.0)).toBe('Cukup');
    expect(classifyScaleFive(2.4)).toBe('Butuh Perbaikan');
  });

  it('validates indicator weights summing to 100%', () => {
    expect(validateWeightsSumTo100([30, 40, 30])).toBe(true);
    expect(validateWeightsSumTo100([33.33, 33.33, 33.34])).toBe(true);
    expect(validateWeightsSumTo100([50, 40])).toBe(false);
    expect(validateWeightsSumTo100([])).toBe(false);
  });

  it('computes weighted project score across indicators and sub-indicators', () => {
    const result = calculateWeightedProjectScore([
      {
        indikatorId: 'ind-1',
        bobot: 30,
        subIndikators: [
          { subIndikatorId: 'sub-1', bobot: 50, skor: 5 },
          { subIndikatorId: 'sub-2', bobot: 50, skor: 5 },
        ],
      },
      {
        indikatorId: 'ind-2',
        bobot: 40,
        subIndikators: [{ subIndikatorId: 'sub-3', bobot: 100, skor: 4 }],
      },
      {
        indikatorId: 'ind-3',
        bobot: 30,
        subIndikators: [{ subIndikatorId: 'sub-4', bobot: 100, skor: 5 }],
      },
    ]);

    expect(result.nilaiAkhir).toBe(92);
    expect(result.grade).toBe('A');
    expect(result.skalaLima).toBe(4.6);
    expect(result.klasifikasi).toBe('Sangat Memuaskan');
    expect(result.perIndikator).toHaveLength(3);
  });

  it('returns zero result cleanly for empty input', () => {
    const result = calculateWeightedProjectScore([]);
    expect(result.nilaiAkhir).toBe(0);
    expect(result.grade).toBe('E');
  });
});
