export const calculateExperienceYears = (
  experiences: { startDate: string; endDate?: string; current?: boolean }[]
): number => {
  if (experiences.length === 0) return 0;
  return Math.max(
    ...experiences.map((exp) => {
      const start = new Date(exp.startDate);
      const end = exp.current ? new Date() : new Date(exp.endDate!);
      return Math.floor(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365)
      );
    })
  );
};
