// Plano modelo oferecido a usuários novos (ABCDEF, 5-6 dias/semana).
// Cada usuário pode aceitar como ponto de partida e depois editar tudo.

export const TEMPLATE_WORKOUT_DAYS = [
  { name: "A — Peito + Tríceps", weekday: 1, cardio: "20 min cardio leve pós-treino", exercises: [
    { name: "Supino reto", target_sets: 4, target_reps: "6-8" },
    { name: "Supino inclinado", target_sets: 4, target_reps: "8" },
    { name: "Crucifixo", target_sets: 3, target_reps: "12" },
    { name: "Paralelas", target_sets: 3, target_reps: "máx" },
    { name: "Tríceps corda", target_sets: 3, target_reps: "12" },
    { name: "Tríceps francês", target_sets: 3, target_reps: "12" },
  ]},
  { name: "B — Costas + Bíceps", weekday: 2, cardio: null, exercises: [
    { name: "Barra fixa", target_sets: 4, target_reps: "máx" },
    { name: "Remada curvada", target_sets: 4, target_reps: "8" },
    { name: "Pulldown", target_sets: 3, target_reps: "10" },
    { name: "Remada baixa", target_sets: 3, target_reps: "10" },
    { name: "Rosca direta", target_sets: 3, target_reps: "10" },
    { name: "Rosca martelo", target_sets: 3, target_reps: "12" },
  ]},
  { name: "C — Pernas", weekday: 3, cardio: null, exercises: [
    { name: "Agachamento livre", target_sets: 4, target_reps: "6-8" },
    { name: "Leg press", target_sets: 4, target_reps: "10" },
    { name: "Stiff", target_sets: 3, target_reps: "10" },
    { name: "Mesa flexora", target_sets: 3, target_reps: "12" },
    { name: "Cadeira extensora", target_sets: 3, target_reps: "12" },
    { name: "Panturrilha em pé", target_sets: 4, target_reps: "15" },
  ]},
  { name: "D — Ombros + Abdômen", weekday: 4, cardio: "20 min cardio leve pós-treino", exercises: [
    { name: "Desenvolvimento com halteres", target_sets: 4, target_reps: "8" },
    { name: "Elevação lateral", target_sets: 4, target_reps: "12" },
    { name: "Elevação posterior", target_sets: 3, target_reps: "12" },
    { name: "Encolhimento", target_sets: 3, target_reps: "12" },
    { name: "Elevação de pernas", target_sets: 4, target_reps: "15" },
    { name: "Prancha (segundos)", target_sets: 3, target_reps: "60" },
  ]},
  { name: "E — Upper pesado + Abdômen", weekday: 5, cardio: null, exercises: [
    { name: "Supino reto", target_sets: 4, target_reps: "5" },
    { name: "Remada curvada", target_sets: 4, target_reps: "6" },
    { name: "Desenvolvimento militar", target_sets: 3, target_reps: "8" },
    { name: "Barra fixa", target_sets: 3, target_reps: "máx" },
    { name: "Abdominal cabo ajoelhado", target_sets: 4, target_reps: "15" },
    { name: "Crunch máquina", target_sets: 4, target_reps: "12" },
  ]},
  { name: "F — Braços + Abdômen", weekday: 6, cardio: "25 min cardio leve", exercises: [
    { name: "Rosca direta barra", target_sets: 4, target_reps: "10" },
    { name: "Tríceps testa", target_sets: 4, target_reps: "10" },
    { name: "Rosca martelo", target_sets: 3, target_reps: "12" },
    { name: "Tríceps corda", target_sets: 3, target_reps: "12" },
    { name: "Roda abdominal", target_sets: 3, target_reps: "10" },
    { name: "Hollow hold (segundos)", target_sets: 3, target_reps: "30" },
  ]},
];

export const TEMPLATE_MEALS = [
  {
    name: "Café da manhã",
    description: "4 ovos + 80 g aveia + 1 banana",
    protein_g: 40,
    kcal: 550,
    ingredients: [
      { food: "Ovo", quantity: 4, unit: "un" },
      { food: "Aveia", quantity: 80, unit: "g" },
      { food: "Banana", quantity: 1, unit: "un" },
    ],
  },
  {
    name: "Lanche da manhã",
    description: "Iogurte natural + 30 g castanhas",
    protein_g: 15,
    kcal: 300,
    ingredients: [
      { food: "Iogurte natural", quantity: 170, unit: "g" },
      { food: "Castanha", quantity: 30, unit: "g" },
    ],
  },
  {
    name: "Almoço",
    description: "180 g frango + 150 g arroz + salada e legumes",
    protein_g: 45,
    kcal: 500,
    ingredients: [
      { food: "Frango", quantity: 180, unit: "g" },
      { food: "Arroz", quantity: 150, unit: "g" },
      { food: "Legumes", quantity: 150, unit: "g" },
    ],
  },
  {
    name: "Pré-treino",
    description: "150 g batata-doce + 150 g frango",
    protein_g: 35,
    kcal: 320,
    ingredients: [
      { food: "Batata-doce", quantity: 150, unit: "g" },
      { food: "Frango", quantity: 150, unit: "g" },
    ],
  },
  {
    name: "Pós-treino",
    description: "Whey + banana (ou arroz + frango)",
    protein_g: 25,
    kcal: 220,
    ingredients: [
      { food: "Whey protein", quantity: 30, unit: "g" },
      { food: "Banana", quantity: 1, unit: "un" },
    ],
  },
  {
    name: "Jantar",
    description: "200 g carne magra + legumes + arroz ou batata",
    protein_g: 45,
    kcal: 480,
    ingredients: [
      { food: "Carne magra", quantity: 200, unit: "g" },
      { food: "Arroz", quantity: 150, unit: "g" },
      { food: "Legumes", quantity: 150, unit: "g" },
    ],
  },
  {
    name: "Ceia",
    description: "Cottage, iogurte grego ou ovos",
    protein_g: 20,
    kcal: 180,
    ingredients: [
      { food: "Queijo cottage", quantity: 150, unit: "g" },
    ],
  },
];
