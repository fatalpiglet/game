export const STAGES = [
  {
    id: 'workshop',
    name: 'Pulse Workshop',
    threshold: 0,
    colors: ['#151b35', '#1f2952', '#2dd4bf'],
  },
  {
    id: 'reactor',
    name: 'Neon Reactor',
    threshold: 180,
    colors: ['#1a183f', '#2d2271', '#818cf8'],
  },
  {
    id: 'matrix',
    name: 'Quantum Matrix',
    threshold: 850,
    colors: ['#1d1537', '#3d2073', '#f472b6'],
  },
  {
    id: 'singularity',
    name: 'Core Singularity',
    threshold: 2600,
    colors: ['#180f2e', '#542f7d', '#f59e0b'],
  },
];

export function getStageByTotalEnergy(totalEnergy) {
  return STAGES.reduce((current, stage) => {
    return totalEnergy >= stage.threshold ? stage : current;
  }, STAGES[0]);
}

export function getNextStage(totalEnergy) {
  return STAGES.find((stage) => totalEnergy < stage.threshold) ?? null;
}
