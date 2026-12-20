export interface StudentGamificationInput {
  readonly completedProjects: number;
  readonly totalSubmissions: number;
  readonly averageGrade: number;
}

export interface StudentGamificationStats {
  readonly xp: number;
  readonly level: 1 | 2 | 3;
  readonly levelName: 'Starter' | 'Explorer' | 'Builder';
  readonly nextLevelXp: number;
  readonly progressToNextPct: number;
  readonly badges: ReadonlyArray<{
    readonly code: string;
    readonly label: string;
    readonly unlocked: boolean;
  }>;
}

export function calculateStudentGamification(
  input: StudentGamificationInput
): StudentGamificationStats {
  const xp = Math.round(
    Math.max(0, input.completedProjects) * 30 +
      Math.max(0, input.totalSubmissions) * 10 +
      Math.max(0, input.averageGrade) * 0.5
  );

  let level: 1 | 2 | 3 = 1;
  let levelName: 'Starter' | 'Explorer' | 'Builder' = 'Starter';
  let nextLevelXp = 80;
  let progressToNextPct = Math.min(100, Math.round((xp / 80) * 100));

  if (xp >= 200) {
    level = 3;
    levelName = 'Builder';
    nextLevelXp = 300;
    progressToNextPct = Math.min(100, Math.round(((xp - 200) / 100) * 100));
  } else if (xp >= 80) {
    level = 2;
    levelName = 'Explorer';
    nextLevelXp = 200;
    progressToNextPct = Math.min(100, Math.round(((xp - 80) / 120) * 100));
  }

  return {
    xp,
    level,
    levelName,
    nextLevelXp,
    progressToNextPct,
    badges: [
      {
        code: 'first_project',
        label: 'Project Pertama',
        unlocked: input.completedProjects >= 1,
      },
      {
        code: 'first_submit',
        label: 'Kontributor Aktif',
        unlocked: input.totalSubmissions >= 1,
      },
      {
        code: 'first_grade',
        label: 'Nilai Perdana',
        unlocked: input.averageGrade > 0,
      },
      {
        code: 'high_achiever',
        label: 'Prestasi Unggul',
        unlocked: input.averageGrade >= 90,
      },
    ],
  };
}
