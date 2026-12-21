import type {
  Wrapped,
  WrappedGame,
  WrappedPlatformGroup,
  WrappedScreen,
} from '../../types/wrapped'
/**
 * Piadas leves da retrospectiva. Cada frase é escolhida pelos nomes dos jogos
 * e pelos números do ano; a mesma pessoa vê sempre as mesmas frases.
 */
import { visibleScreens } from './screens'

export const PLATFORM_LABEL: Record<WrappedPlatformGroup, string> = {
  PC: 'PC',
  PLAYSTATION: 'PlayStation',
  XBOX: 'Xbox',
  NINTENDO: 'Nintendo',
  OTHER: 'Outros',
}

const TJ: [RegExp, string][] = [
  [/elden ring/i, '“Você morreu” apareceu mais vezes que o seu nome.'],
  [/dark souls|bloodborne|sekiro/i, 'Morrer faz parte do plano, certo?'],
  [/zelda/i, 'Você se perdeu explorando, e a princesa que espere.'],
  [/grand theft auto/i, 'Dirigiu errado por um bom motivo.'],
  [/skyrim/i, 'Ainda tem uma flecha no seu joelho.'],
  [/portal/i, 'O bolo é uma mentira, mas o jogo é verdade.'],
  [/half-life/i, 'Half-Life 3 continua só na lenda.'],
  [/witcher/i, 'Quantas partidas de Gwent no meio da missão?'],
  [/mario|odyssey/i, 'Mais um castelo, e a princesa em outro.'],
  [/minecraft|terraria/i, 'Construiu uma casa e cavou o resto.'],
  [/stardew/i, 'Só mais um dia na fazenda… e já era madrugada.'],
  [/undertale/i, 'Ninguém precisava morrer, mas você tentou.'],
  [/hades/i, 'Fugiu do inferno mais vezes que muita gente do trabalho.'],
  [/cyberpunk/i, 'Depois de tantos patches, agora vai.'],
  [/baldur/i, 'Você abriu o guia só uma vezinha, né?'],
  [/mass effect/i, 'Shepard aprova a sua escolha de diálogo.'],
  [/fallout/i, 'A guerra nunca muda; o seu save, sim.'],
  [
    /dead space|silent hill|resident evil|alan wake/i,
    'Jogou com a luz acesa, sem vergonha.',
  ],
  [/celeste|hollow knight|cuphead/i, 'Cada morte foi um degrau.'],
  [
    /league of legends|fortnite|overwatch|counter-strike/i,
    'Só mais uma partida, e já era de manhã.',
  ],
  [/doom/i, 'Rasgar e rasgar, do jeito que o jogo manda.'],
  [/persona/i, 'O vínculo com os amigos foi mais difícil que o chefe.'],
  [/death stranding/i, 'Entregou todas as caixas, e ainda deu like.'],
  [/god of war/i, '“Menino!”'],
  [/last of us/i, 'Ainda tem nó na garganta.'],
  [/assassin/i, 'Escalou tudo, caiu em feno.'],
  [
    /call of duty|battlefield/i,
    'Campanha em dia, partida on-line só no sonho.',
  ],
  [/final fantasy|chrono/i, 'Os mais de mil menus agradecem.'],
  [
    /disco elysium|life is strange/i,
    'Cada escolha pesou. Você ainda pensa nela.',
  ],
]
TJ.push(
  [/elden ring/i, 'Primeiro o chefe, depois a câmera, depois o chefe de novo.'],
  [/grand theft auto/i, 'A polícia que me desculpe, o mapa era grande demais.'],
  [/zelda/i, 'Cozinhou, coletou, escalou. Salvar o reino ficou para depois.'],
  [/mario/i, 'Pulou em tudo que se mexe, e funcionou.'],
  [/portal/i, 'Pensou com portais e ainda caiu no ácido.'],
  [/half-life/i, 'Pé de cabra: a ferramenta mais completa do jogo.'],
  [/witcher/i, 'Roach apareceu em cima de um telhado, de novo.'],
  [/skyrim/i, 'Quantos queijos você roubou antes do dragão?'],
  [/god of war/i, 'Pai e filho, e muito machado no meio.'],
  [/fallout/i, 'Vault-Tec agradece a sua visita.'],
  [/assassin/i, 'Salto de fé é só um nome bonito para “cair e torcer”.'],
  [/mass effect/i, 'Renegado ou paragon, o Normandy espera.'],
  [/red dead/i, 'O cavalo morreu menos que você, e ainda assim chorou.'],
  [/bioshock/i, 'Would you kindly… zerar até o fim?'],
  [/batman|arkham/i, 'Eu sou o Batman, e você, o jogador.'],
  [/uncharted/i, 'Nathan Drake escala, você aperta o botão e sobrevive.'],
  [
    /horizon|tomb raider|ghost of tsushima|spider-man/i,
    'Mundo aberto, mapa cheio de ícones, e você marcou todos.',
  ],
  [
    /far cry|watch dogs|metro/i,
    'Torre, base, outro ponto no mapa: tudo ao seu alcance.',
  ],
  [/metal gear/i, 'Snake? Snake?! SNAAAKE!'],
  [/max payne/i, 'Dor, câmera lenta e comprimidos analgésicos.'],
  [
    /diablo|warcraft|starcraft|age of empires|civilization/i,
    'Só mais um turno… e já era hora do café.',
  ],
  [/hotline miami/i, 'Trilha ótima, mãos rápidas, e uma máscara de galinha.'],
  [/outer wilds/i, 'Quantas vezes você explodiu no sol de novo?'],
  [/hades|cuphead|hollow knight/i, 'Chefão é só um tutorial que mata.'],
  [/left 4 dead|dying light|walking dead/i, 'Zumbi bom é zumbi pelo caminho.'],
  [
    /journey|firewatch|inside|limbo|edith finch/i,
    'Poucas palavras e um nó na garganta.',
  ],
  [/disco elysium|undertale/i, 'O texto mais bem escrito da sua estante.']
)
const MONTH_JOKES: string[] = [
  'Ano novo, jogo novo.',
  'Carnaval? Você preferiu o save.',
  'Março: o frio chegou, o controle também.',
  'Abril foi de feriado e sofá.',
  'Maio: o mês do “só mais um capítulo”.',
  'Junho: festa junina? Só se for a do chefão.',
  'Julho de férias é o melhor amigo do backlog.',
  'Agosto sem feriado e com muito jogo.',
  'Setembro: a primavera chegou, você nem viu.',
  'Outubro, mês do medo… e de zerar de tudo.',
  'Novembro: Black Friday e fila de espera.',
  'Dezembro: correndo para fechar a lista antes da virada.',
]
const GENRE_JOKES: Record<string, string[]> = {
  Tiro: ['Muita bala, pouca paciência.', 'Mira boa e dedo nervoso.'],
  RPG: [
    'Escolher o diálogo é fácil; o chefe é que não perdoa.',
    'Mais menus que um restaurante, e você adorou.',
  ],
  Plataforma: [
    'Pular é com você mesmo.',
    'Uma plataforma, mil quedas, zero rancor.',
  ],
  Aventura: [
    'Curte uma boa história, e um bom baú.',
    'Todo baú é uma promessa.',
  ],
  'Quebra-cabeça': [
    'Cérebro em dia.',
    'Aquele “ahá!” vale mais que qualquer troféu.',
  ],
  Estratégia: [
    'Só mais um turno… e já amanheceu.',
    'Planejou tudo, até o improviso.',
  ],
  Corrida: [
    'Pé embaixo, sem olhar o retrovisor.',
    'Largou na frente e nem lembra de frear.',
  ],
  Luta: [
    'Apertar botão aleatório também é estratégia.',
    'Combo perfeito, só falta o controle sobreviver.',
  ],
  Simulação: [
    'Gerenciou tudo, menos o sono.',
    'Tudo funcionando, até o seu horário de dormir.',
  ],
}
const PLATFORM_JOKES: Record<string, string[]> = {
  PC: [
    'Time PC: o upgrade nunca acaba.',
    'No PC, o jogo roda; o bolso é que sofre.',
  ],
  Xbox: [
    'O Game Pass já sabe o seu nome.',
    'Biblioteca do Game Pass: entrou, não saiu.',
  ],
  PlayStation: [
    'A estante de troféus agradece.',
    'Platina é só questão de tempo.',
  ],
  Nintendo: [
    'Nostalgia em dia, e o Mario te espera.',
    'Aqui o jogo é feliz, e o seu sorriso também.',
  ],
}

const hash = (text: string) => {
  let h = 7
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

const pick = (options: string[], seed: string) =>
  options[hash(seed) % options.length]

/** Nome curto para caber numa frase: corta depois de ":" ou de um travessão. */
export function shortName(name: string) {
  if (name.length <= 32) return name
  const head = name.split(/\s[–—-]\s|:\s/)[0]
  return head.length >= 8 && head.length <= 32
    ? head
    : `${name.slice(0, 30).trimEnd()}…`
}

function titleJoke(name: string, salt = '') {
  const matches = TJ.filter(([pattern]) => pattern.test(name))
  return matches.length
    ? matches[hash(name + salt) % matches.length][1]
    : undefined
}

export type WrappedJokes = Partial<Record<WrappedScreen, string>>

const dayNumber = (game: WrappedGame) =>
  Date.UTC(
    Number(game.completedAt.slice(0, 4)),
    Number(game.completedAt.slice(5, 7)) - 1,
    Number(game.completedAt.slice(8, 10))
  ) / 864e5

/**
 * Uma frase por tela, no máximo. Telas sem dados suficientes ficam sem frase.
 */
export function buildJokes(source: Wrapped): WrappedJokes {
  const wrapped = { ...source, screens: visibleScreens(source) }
  const games = wrapped.games.map(game => ({
    ...game,
    name: shortName(game.name),
  }))
  const total = wrapped.total
  const jokes: WrappedJokes = {}
  if (!games.length) return jokes

  const byId = new Map(games.map(game => [game.igdbId, game]))
  const nameOf = (id: number | null | undefined) =>
    (id != null ? byId.get(id)?.name : undefined) ?? games[0].name
  const short = (game: WrappedGame) => ({ ...game, name: shortName(game.name) })
  const first = short(wrapped.first)
  const last = short(wrapped.last)
  const topRated = byId.get(wrapped.ratings.top[0])
  const top = topRated ?? first

  if (total === 1) jokes.abertura = 'Um só, mas bem zerado.'
  else if (total === 2) jokes.abertura = 'Dois: qualidade acima de quantidade.'
  else if (total <= 6) jokes.abertura = 'Dá para contar nos dedos de uma mão.'
  else if (total <= 12)
    jokes.abertura = pick(
      [
        'Mais ou menos um por mês. Constância de campeão.',
        'Quase um por mês, sem pressa e sem culpa.',
        `${top.name} que o diga: o ano foi bem aproveitado.`,
      ],
      top.name
    )
  else if (total <= 30)
    jokes.abertura = pick(
      [
        'Mais de dois por mês. O backlog está tremendo.',
        `Com ${top.name} no meio, ninguém reclama.`,
      ],
      top.name
    )
  else if (total <= 80) jokes.abertura = 'Um a cada cinco dias. Sol? Que sol?'
  else
    jokes.abertura = 'Mais de um a cada três dias. O sofá já tem o seu formato.'

  if (games.length >= 2) {
    const gap = Math.round(dayNumber(last) - dayNumber(first))
    const own = titleJoke(first.name, 'p')
    jokes['primeiro-ultimo'] =
      gap < 60
        ? `${first.name} e ${last.name}, tudo em ${gap} dias. Foi maratona ou fuga do mundo?`
        : own
          ? `${first.name} abriu o ano. ${own} E ${last.name} fechou.`
          : pick(
              [
                `${first.name} abriu o ano e ${last.name} fechou. No meio, muito controle gasto.`,
                `De ${first.name} a ${last.name}: um ano inteiro de “só mais uma fase”.`,
                `Começou com ${first.name}, terminou com ${last.name}. Coerência é para os fracos.`,
                `${first.name} no começo, ${last.name} no fim. O sofá agradece os dois.`,
              ],
              first.name + last.name
            )
  }

  if (total >= 3) {
    const max = Math.max(...wrapped.months)
    const peak = wrapped.months.indexOf(max)
    const empty = wrapped.months.filter(count => !count).length
    const peakGame = games.find(
      game => Number(game.completedAt.slice(5, 7)) - 1 === peak
    )
    jokes['mes-a-mes'] =
      empty >= 3 && total >= 8
        ? `${empty} meses sem zerar nada. Descansando, ou num RPG de 200 horas?`
        : pick(
            [
              MONTH_JOKES[peak],
              `${MONTH_JOKES[peak]} ${peakGame?.name ?? first.name} puxou a fila.`,
            ],
            peakGame?.name ?? first.name
          )
  }

  if (wrapped.screens.includes('tempo')) {
    const hours = wrapped.hours.total
    const giant = nameOf(wrapped.hours.giant?.igdbId)
    const giantHours = wrapped.hours.giant?.hours ?? 0
    jokes.tempo = pick(
      [
        `Dava para assistir à trilogia estendida de O Senhor dos Anéis ${Math.max(1, Math.round(hours / 11.4))} vezes.`,
        `São ${Math.max(1, Math.round(hours / 24))} dias seguidos sem dormir, comer ou ir ao banheiro.`,
        `Dava para ir de São Paulo a Tóquio ${Math.max(1, Math.round(hours / 24))} vezes, só de ida e sem escala.`,
        `Só ${giant} já tomou ${giantHours} horas. O resto veio de brinde.`,
      ],
      giant + hours
    )
  }

  if (wrapped.screens.includes('gigante') && wrapped.hours.giant) {
    const giant = wrapped.hours.giant
    const name = nameOf(giant.igdbId)
    jokes.gigante =
      titleJoke(name, 'g') ??
      pick(
        [
          `${giant.hours} horas num jogo só. Dava para aprender outro idioma.`,
          `${giant.hours} horas em ${name}: mais do que muita gente dedica a uma faculdade de fim de semana.`,
          `${name} te tomou ${giant.hours} horas, e nem pediu licença.`,
        ],
        name
      )
  }

  if (wrapped.screens.includes('generos') && wrapped.genres[0]) {
    const lead = wrapped.genres[0]
    jokes.generos = pick(
      GENRE_JOKES[lead.name] ?? [
        'Fiel ao seu gênero, sem medo de repetir.',
        `${nameOf(lead.igdbId)} que o diga.`,
      ],
      nameOf(lead.igdbId)
    )
  }

  if (wrapped.screens.includes('novos-antigos')) {
    const old = byId.get(wrapped.releases.oldestIgdbId ?? -1)
    const newest = byId.get(wrapped.releases.newestIgdbId ?? -1)
    if (old?.releaseYear != null && newest?.releaseYear != null) {
      const span = newest.releaseYear - old.releaseYear
      jokes['novos-antigos'] = pick(
        [
          `${old.name} (${old.releaseYear}) e ${newest.name} (${newest.releaseYear}): ${span} anos separam os dois, e você zerou ambos.`,
          `Do ${old.name} ao ${newest.name}, você jogou ${span} anos de história dos games.`,
          `${old.name} tem ${wrapped.year - old.releaseYear} anos e ${newest.name} é de ${newest.releaseYear}. Gosto não tem idade.`,
        ],
        old.name + newest.name
      )
    }
  }

  let notesJoke: string | undefined
  if (wrapped.screens.includes('notas') && wrapped.ratings.average != null) {
    const average = wrapped.ratings.average
    const name = top.name
    const own = titleJoke(name, 'n')
    notesJoke = own
    jokes.notas =
      own && average >= 3
        ? `${name} levou a maior nota. ${own}`
        : average >= 4.2
          ? 'Nota alta: ou você escolhe muito bem, ou é generoso.'
          : average < 3
            ? 'Crítico exigente, hein? Os jogos que se cuidem.'
            : pick(
                [
                  `${name} ficou no topo, e a média diz que você é justo.`,
                  'Nota na média: justo, sem favoritismo.',
                ],
                name
              )
  }

  if (wrapped.screens.includes('analises') && wrapped.review) {
    const name = nameOf(wrapped.review.igdbId)
    const own = titleJoke(name, 'a')
    jokes.analises =
      (own !== notesJoke ? own : undefined) ??
      pick(
        [
          wrapped.review.count >= 10
            ? 'Você escreve mais do que muito crítico.'
            : 'Poucas análises, mas com carinho.',
          `${name} rendeu até texto. Isso é amor.`,
          'Textão com carinho, do jeito que a gente gosta.',
        ],
        name
      )
  }

  if (wrapped.screens.includes('plataformas') && wrapped.platforms[0]) {
    const lead = PLATFORM_LABEL[wrapped.platforms[0].group]
    jokes.plataformas = pick(
      PLATFORM_JOKES[lead] ?? ['Não tem plataforma ruim, só jogo bom.'],
      first.name + lead
    )
  }

  if (wrapped.screens.includes('todos'))
    jokes.todos =
      total <= 12
        ? pick(
            [
              'Cada capa uma história, e algumas com final triste.',
              `De ${first.name} a ${last.name}, tudo isso passou pelas suas mãos.`,
            ],
            first.name
          )
        : total <= 60
          ? 'A estante mais bonita que você já viu.'
          : 'Isso aí já é uma coleção de museu.'

  return jokes
}
