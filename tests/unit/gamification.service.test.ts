import { describe, expect, it } from 'vitest';
import { calculateStudentGamification } from '@/services/gamification.service';

describe('gamification.service', () => {
  it('assigns Starter level for new students', () => {
    const stats = calculateStudentGamification({
      completedProjects: 0,
      totalSubmissions: 1,
      averageGrade: 0,
    });
    expect(stats.xp).toBe(10);
    expect(stats.level).toBe(1);
    expect(stats.levelName).toBe('Starter');
    expect(stats.badges.find((b) => b.code === 'first_submit')?.unlocked).toBe(true);
    expect(stats.badges.find((b) => b.code === 'first_project')?.unlocked).toBe(false);
  });

  it('assigns Explorer level for mid-tier XP (80..199)', () => {
    const stats = calculateStudentGamification({
      completedProjects: 2,
      totalSubmissions: 3,
      averageGrade: 84,
    });
    expect(stats.xp).toBe(132);
    expect(stats.level).toBe(2);
    expect(stats.levelName).toBe('Explorer');
  });

  it('assigns Builder level and unlocks all badges for high achievers', () => {
    const stats = calculateStudentGamification({
      completedProjects: 6,
      totalSubmissions: 5,
      averageGrade: 94,
    });
    expect(stats.xp).toBe(277);
    expect(stats.level).toBe(3);
    expect(stats.levelName).toBe('Builder');
    expect(stats.badges.every((b) => b.unlocked)).toBe(true);
  });
});
