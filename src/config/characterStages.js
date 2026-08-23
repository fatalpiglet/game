export const CHARACTER_STAGES = [
  {
    id: 'street',
    name: 'На улице',
    role: 'Потерявший всё',
    threshold: 0,
    portrait: 'hero-early',
    background: 'underpass-bg',
    colors: ['#23162d', '#3b2250', '#f97316'],
    chapterTitle: 'Первые шаги',
    chapterBody: 'Ты начинаешь без опоры. Любая мелочь имеет значение, а каждый день — это борьба за шанс начать заново.',
  },
  {
    id: 'yard',
    name: 'Во дворах',
    role: 'Дворовый выживший',
    threshold: 140,
    portrait: 'hero-early',
    background: 'underpass-bg',
    colors: ['#1c2435', '#253d63', '#38bdf8'],
    chapterTitle: 'Первые связи',
    chapterBody: 'Ты больше не просто просишь помощь. Появляются подработки, знакомые лица и ощущение, что можно вернуться к нормальной жизни.',
  },
  {
    id: 'market',
    name: 'Рынок',
    role: 'Подрабатывающий трудяга',
    threshold: 700,
    portrait: 'hero-mid',
    background: 'underpass-bg',
    colors: ['#142b2f', '#1f5c63', '#2dd4bf'],
    chapterTitle: 'Рабочий ритм',
    chapterBody: 'Стабильность ещё хрупкая, но уже есть режим, первые накопления и уважение тех, кто видит в тебе не слабость, а характер.',
  },
  {
    id: 'stall',
    name: 'Точка',
    role: 'Хозяин точки',
    threshold: 3200,
    portrait: 'hero-mid',
    background: 'underpass-bg',
    colors: ['#221d38', '#403172', '#8b5cf6'],
    chapterTitle: 'Своя территория',
    chapterBody: 'У тебя появляются постоянные решения: как тратить, с кем работать и на чём строить дальнейший рост.',
  },
  {
    id: 'district',
    name: 'Район',
    role: 'Местный делец',
    threshold: 9000,
    portrait: 'hero-late',
    background: 'underpass-bg',
    colors: ['#251933', '#5b2778', '#f472b6'],
    chapterTitle: 'Имя в районе',
    chapterBody: 'Люди уже знают тебя. Репутация начинает работать вместе с деньгами, а решения становятся заметно дороже.',
  },
  {
    id: 'business',
    name: 'Бизнес',
    role: 'Начинающий бизнесмен',
    threshold: 28000,
    portrait: 'hero-late',
    background: 'underpass-bg',
    colors: ['#181f35', '#1d4ed8', '#facc15'],
    chapterTitle: 'Система вместо выживания',
    chapterBody: 'Ты больше не выбираешь между ночью на улице и случайной подработкой. Теперь ты строишь систему, а не просто выживаешь.',
  },
];

export function getStageByCash(totalCash) {
  return CHARACTER_STAGES.reduce((current, stage) => {
    return totalCash >= stage.threshold ? stage : current;
  }, CHARACTER_STAGES[0]);
}

export function getNextStage(totalCash) {
  return CHARACTER_STAGES.find((stage) => totalCash < stage.threshold) ?? null;
}
