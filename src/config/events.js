export const EVENT_DEFINITIONS = [
  {
    id: 'vendor_help',
    minCash: 0,
    weight: 4,
    title: 'Добрый продавец',
    body: 'Продавец у рынка замечает, что ты не халтуришь. Он предлагает подработку на разгрузке прямо сейчас.',
    choices: [
      {
        id: 'take_shift',
        label: 'Взяться за разгрузку',
        description: '+85 ₽, -12 энергии, +2 репутации',
        effects: { cash: 85, energy: -12, reputation: 2, morale: 2 },
      },
      {
        id: 'ask_for_food',
        label: 'Попросить еду вместо денег',
        description: '+9 энергии, +6 морали, +1 репутация',
        effects: { energy: 9, morale: 6, reputation: 1, hygiene: 2 },
      },
      {
        id: 'decline',
        label: 'Поблагодарить и идти дальше',
        description: '+3 морали',
        effects: { morale: 3 },
      },
    ],
  },
  {
    id: 'social_worker',
    minCash: 80,
    weight: 3,
    title: 'Социальный работник',
    body: 'Тебе предлагают место, где можно умыться, выпить чаю и услышать о временной помощи.',
    choices: [
      {
        id: 'accept_help',
        label: 'Принять помощь',
        description: '+22 гигиены, +8 морали, +2 репутации',
        effects: { hygiene: 22, morale: 8, reputation: 2 },
      },
      {
        id: 'take_contacts',
        label: 'Взять контакты и не задерживаться',
        description: '+1 уровень контактов-удачи события',
        effects: { upgradeLevels: { contacts: 1 }, morale: 2 },
      },
    ],
  },
  {
    id: 'night_shift',
    minCash: 600,
    weight: 2,
    title: 'Ночная смена',
    body: 'Есть шанс заработать за ночь больше обычного, но придётся выложиться и потерять силы.',
    choices: [
      {
        id: 'work_hard',
        label: 'Согласиться на тяжёлую смену',
        description: '+260 ₽, -28 энергии, -8 гигиены, +1 репутация',
        effects: { cash: 260, energy: -28, hygiene: -8, reputation: 1 },
      },
      {
        id: 'play_safe',
        label: 'Отказаться и сохранить силы',
        description: '+7 морали, +10 энергии',
        effects: { morale: 7, energy: 10 },
      },
    ],
  },
  {
    id: 'small_investor',
    minCash: 3000,
    weight: 1,
    title: 'Маленький инвестор',
    body: 'Знакомый предлагает скинуться на небольшую точку. Риск есть, но рост может ускориться.',
    choices: [
      {
        id: 'invest',
        label: 'Вложиться',
        description: '-350 ₽ сейчас, +2 уровня подработок, +4 репутации',
        effects: { cash: -350, upgradeLevels: { sideJobs: 2 }, reputation: 4 },
        requirements: { cash: 350 },
      },
      {
        id: 'wait',
        label: 'Подождать и не рисковать',
        description: '+5 морали, +2 репутации',
        effects: { morale: 5, reputation: 2 },
      },
    ],
  },
  {
    id: 'press_interview',
    minCash: 9000,
    weight: 1,
    title: 'Небольшое интервью',
    body: 'О местной истории роста хотят сделать заметку. Можно показать себя достойно или упустить момент.',
    choices: [
      {
        id: 'prepare',
        label: 'Подготовиться и выступить',
        description: '+6 репутации, +1 уровень опрятного образа, +180 ₽',
        effects: { reputation: 6, cash: 180, upgradeLevels: { cleanStyle: 1 } },
      },
      {
        id: 'skip',
        label: 'Пока рано, отказаться',
        description: '+4 морали',
        effects: { morale: 4 },
      },
    ],
  },
];
