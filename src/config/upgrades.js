export const UPGRADE_DEFINITIONS = {
  toolBag: {
    id: 'toolBag',
    title: 'Сумка с инструментами',
    description: 'Усиливает активный заработок: можно брать больше мелких задач.',
    baseCost: 28,
    costScale: 1.58,
    valueText: '+1.25 ₽ за тап',
  },
  sideJobs: {
    id: 'sideJobs',
    title: 'Постоянные подработки',
    description: 'Даёт пассивный доход за счёт повторяющихся поручений.',
    baseCost: 70,
    costScale: 1.67,
    valueText: '+1.05 ₽/сек',
  },
  cleanStyle: {
    id: 'cleanStyle',
    title: 'Опрятный образ',
    description: 'Повышает качество всех доходов и репутацию.',
    baseCost: 120,
    costScale: 1.82,
    valueText: '+7% к доходу',
  },
  contacts: {
    id: 'contacts',
    title: 'Полезные контакты',
    description: 'Увеличивает вероятность сильных событий и открывает более выгодные варианты.',
    baseCost: 180,
    costScale: 1.9,
    valueText: '+3% к удаче событий',
  },
};

export function getUpgradeCost(definition, level) {
  return Math.floor(definition.baseCost * Math.pow(definition.costScale, level));
}
