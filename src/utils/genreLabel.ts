// Mesmos nomes da retrospectiva (`utils/genre-pt.ts` no backend).
const GENRE_PT: Record<string, string> = {
  Shooter: 'Tiro',
  'Role-playing (RPG)': 'RPG',
  Platform: 'Plataforma',
  Adventure: 'Aventura',
  Puzzle: 'Quebra-cabeça',
  Strategy: 'Estratégia',
  'Real Time Strategy (RTS)': 'Estratégia em tempo real',
  'Turn-based strategy (TBS)': 'Estratégia por turnos',
  Tactical: 'Tática',
  Racing: 'Corrida',
  Fighting: 'Luta',
  Simulator: 'Simulação',
  Sport: 'Esporte',
  "Hack and slash/Beat 'em up": 'Ação e combate',
  'Visual Novel': 'Visual novel',
  'Card & Board Game': 'Cartas e tabuleiro',
  Music: 'Música',
  'Quiz/Trivia': 'Perguntas e respostas',
}

export function genreLabel(genre: string) {
  return GENRE_PT[genre] ?? genre
}
