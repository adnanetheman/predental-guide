// The course categories used by the checker (Biology, General chemistry and so on).

// ---------- data ----------
const CATS = [
  {id:'bio', n:'Biology', h:'General, introductory or cell biology', lab:1},
  {id:'chem', n:'General chemistry', lab:1},
  {id:'orgo', n:'Organic chemistry', lab:1},
  {id:'biochem', n:'Biochemistry', lab:1, upper:1},
  {id:'physio', n:'Human or mammalian physiology', h:'Not animal or plant physiology', lab:1},
  {id:'anat', n:'Anatomy', h:'Human anatomy', lab:1},
  {id:'micro', n:'Microbiology', lab:1},
  {id:'physics', n:'Physics', lab:1},
  {id:'life', n:'Other life sciences', h:'Genetics, immunology, ecology, zoology, pharmacology, neuroscience', lab:1},
  {id:'eng', n:'English or writing'},
  {id:'hum', n:'Humanities or social sciences', h:'Psychology, sociology, history, philosophy, economics'},
  {id:'stats', n:'Statistics'},
  {id:'calc', n:'Calculus'},
  {id:'nutr', n:'Nutrition'},
  {id:'other', n:'Other courses', h:'Anything else, counts toward electives'}
];
const ALL = CATS.map(c=>c.id);
