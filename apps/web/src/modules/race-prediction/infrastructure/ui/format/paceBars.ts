export interface PaceBar {
  heightPercent: number;
  opacity: number;
}

export const computePaceBars = (paceInSecondsPerKm: number[]): PaceBar[] => {
  const speeds = paceInSecondsPerKm.map((pace) => 1 / pace);
  const min = Math.min(...speeds);
  const max = Math.max(...speeds);
  const flat = max - min < 1e-9;
  return speeds.map((v) => {
    const norm = flat ? 0.6 : (v - min) / (max - min);
    return {
      heightPercent: flat ? 70 : 42 + norm * 58,
      opacity: Number((0.42 + norm * 0.58).toFixed(2)),
    };
  });
};
