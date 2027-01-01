import {
  Drama,
  Episode,
  EpisodeReaction,
  FeedActivity,
  ListStatus,
  NotificationItem,
  OriginTag,
  Review,
  SealId,
  UserDramaState,
  CustomList
} from '../types/karu';

export const LIST_STATUS_LABELS: Record<ListStatus, string> = {
  assistindo: 'Assistindo',
  quero_assistir: 'Quero assistir',
  concluido: 'Concluído',
  pausado: 'Pausado',
  abandonado: 'Abandonado'
};

export const ORIGIN_TAGS: OriginTag[] = [
  'K-Drama',
  'C-Drama',
  'J-Drama',
  'T-Drama'
];

export const SEALS_META: Record<
  SealId,
  { label: string; emoji: string; description: string }
> = {
  conforto: {
    label: 'Conforto',
    emoji: '🎬',
    description: 'Aquece o coração e acalma a semana'
  },
  ost_impecavel: {
    label: 'OST impecável',
    emoji: '🎧',
    description: 'Trilha sonora que fica na cabeça por meses'
  },
  plot_twist: {
    label: 'Plot twist',
    emoji: '🍿',
    description: 'Virada de roteiro difícil de prever'
  },
  ressaca_dorameira: {
    label: 'Ressaca dorameira',
    emoji: '🐱',
    description: 'Difícil começar outro depois do final'
  }
};

function makeEpisodes(total: number, avgMinutes: number, titles?: string[]): Episode[] {
  return Array.from({ length: total }, (_, idx) => ({
    number: idx + 1,
    title: titles?.[idx] ?? `Episódio ${idx + 1}`,
    durationMinutes: avgMinutes
  }));
}

export const INITIAL_CATALOG: Drama[] = [
  {
    id: 'quando-o-amor-floresce',
    tmdbId: 100757,
    titlePt: 'Quando o Amor Floresce',
    originalTitle: '화양연화 – 삶이 꽃이 되는 순간',
    originTag: 'K-Drama',
    year: 2020,
    status: 'Finalizado',
    genres: ['Romance', 'Melodrama'],
    synopsis:
      'Um primeiro amor universitário volta a se cruzar vinte anos depois, quando as escolhas da vida adulta já mudaram tudo ao redor.',
    totalEpisodes: 16,
    avgEpisodeMinutes: 65,
    rating: 4.6,
    ratingsCount: 312,
    streamingOn: ['Viki', 'Netflix'],
    posterGradient: ['#2B123F', '#6C47FF', '#FF2E74'],
    posterAccent: '#FFB800',
    featured: true,
    trendingRank: 1,
    sealCounts: {
      conforto: 94,
      ost_impecavel: 148,
      plot_twist: 21,
      ressaca_dorameira: 112
    },
    episodes: makeEpisodes(16, 65, [
      'A primavera que voltou',
      'O piano sob a neve',
      'Cartas que não foram enviadas',
      'O que o tempo não apagou'
    ])
  },
  {
    id: 'pousando-no-amor',
    tmdbId: 94796,
    titlePt: 'Pousando no Amor',
    originalTitle: '사랑의 불시착',
    originTag: 'K-Drama',
    year: 2019,
    status: 'Finalizado',
    genres: ['Romance', 'Comédia', 'Drama'],
    synopsis:
      'Após um acidente de parapente, uma herdeira sul-coreana cai do outro lado da fronteira e encontra abrigo na casa de um oficial reservado.',
    totalEpisodes: 16,
    avgEpisodeMinutes: 75,
    rating: 4.9,
    ratingsCount: 845,
    streamingOn: ['Netflix'],
    posterGradient: ['#191433', '#3E2D8C', '#FF2E74'],
    posterAccent: '#FFB800',
    trendingRank: 2,
    sealCounts: {
      conforto: 260,
      ost_impecavel: 310,
      plot_twist: 74,
      ressaca_dorameira: 420
    },
    episodes: makeEpisodes(16, 75, [
      'Ventos fora de rota',
      'O esconderijo na vila',
      'Promessa à beira do trem',
      'Luzes na escuridão'
    ])
  },
  {
    id: 'amor-oculto',
    tmdbId: 229055,
    titlePt: 'Amor Oculto',
    originalTitle: '偷偷藏不住',
    originTag: 'C-Drama',
    year: 2023,
    status: 'Finalizado',
    genres: ['Romance', 'Juventude', 'Cotidiano'],
    synopsis:
      'Sang Zhi guarda uma paixão silenciosa pelo melhor amigo do irmão desde a escola até reencontrá-lo na universidade em outra cidade.',
    totalEpisodes: 25,
    avgEpisodeMinutes: 45,
    rating: 4.8,
    ratingsCount: 520,
    streamingOn: ['Netflix', 'Youku'],
    posterGradient: ['#2D1B69', '#6C47FF', '#A78BFA'],
    posterAccent: '#FFB800',
    trendingRank: 3,
    sealCounts: {
      conforto: 388,
      ost_impecavel: 164,
      plot_twist: 12,
      ressaca_dorameira: 245
    },
    episodes: makeEpisodes(25, 45, [
      'O amigo do meu irmão',
      'Caderno de matemática',
      'Uma viagem até Yihe',
      'Pequenos gestos'
    ])
  },
  {
    id: 'first-love-hatsukoi',
    tmdbId: 114407,
    titlePt: 'First Love',
    originalTitle: 'First Love 初恋',
    originTag: 'J-Drama',
    year: 2022,
    status: 'Finalizado',
    genres: ['Romance', 'Drama'],
    synopsis:
      'Inspirado nas canções de Hikaru Utada, o drama acompanha duas décadas na vida de Yae e Harumichi entre encontros, memória e recomeços em Hokkaido.',
    totalEpisodes: 9,
    avgEpisodeMinutes: 55,
    rating: 4.7,
    ratingsCount: 289,
    streamingOn: ['Netflix'],
    posterGradient: ['#1E1B2E', '#B45309', '#FFB800'],
    posterAccent: '#FAF9FD',
    trendingRank: 4,
    sealCounts: {
      conforto: 102,
      ost_impecavel: 298,
      plot_twist: 35,
      ressaca_dorameira: 196
    },
    episodes: makeEpisodes(9, 55, [
      'Quando o lilás floresce',
      'O primeiro som no fone',
      'Napolitan',
      'A rota de voo'
    ])
  },
  {
    id: 'alquimia-das-almas',
    tmdbId: 135157,
    titlePt: 'Alquimia das Almas',
    originalTitle: '환혼',
    originTag: 'K-Drama',
    year: 2022,
    status: 'Finalizado',
    genres: ['Fantasia', 'Romance', 'Ação'],
    synopsis:
      'No reino fictício de Daeho, uma guerreira presa em um corpo frágil treina um jovem nobre em busca do próprio destino.',
    totalEpisodes: 20,
    avgEpisodeMinutes: 80,
    rating: 4.8,
    ratingsCount: 614,
    streamingOn: ['Netflix'],
    posterGradient: ['#141026', '#4C1D95', '#FF2E74'],
    posterAccent: '#FFB800',
    trendingRank: 5,
    sealCounts: {
      conforto: 68,
      ost_impecavel: 274,
      plot_twist: 342,
      ressaca_dorameira: 309
    },
    episodes: makeEpisodes(20, 80, [
      'A sombra de Naksu',
      'Mestra e discípulo',
      'A espada de Songrim',
      'O segredo da pedra de gelo'
    ])
  },
  {
    id: '2gether-the-series',
    tmdbId: 99778,
    titlePt: '2gether: A Série',
    originalTitle: 'เพราะเราคู่กัน',
    originTag: 'T-Drama',
    year: 2020,
    status: 'Finalizado',
    genres: ['Romance', 'Comédia', 'Música'],
    synopsis:
      'Para escapar de um admirador insistente na faculdade, Tine convence o guitarrista reservado Sarawat a fingir um namoro.',
    totalEpisodes: 13,
    avgEpisodeMinutes: 50,
    rating: 4.5,
    ratingsCount: 410,
    streamingOn: ['Viki'],
    posterGradient: ['#241645', '#7C3AED', '#A78BFA'],
    posterAccent: '#FFB800',
    trendingRank: 6,
    sealCounts: {
      conforto: 230,
      ost_impecavel: 185,
      plot_twist: 18,
      ressaca_dorameira: 128
    },
    episodes: makeEpisodes(13, 50, [
      'O clube de música',
      'Um acordo inesperado',
      'Ensaio depois da aula',
      'Scrubb no fone'
    ])
  },
  {
    id: 'o-amor-mora-ao-lado',
    tmdbId: 242101,
    titlePt: 'O Amor Mora ao Lado',
    originalTitle: '엄마친구아들',
    originTag: 'K-Drama',
    year: 2024,
    status: 'Em exibição',
    genres: ['Comédia Romântica', 'Cotidiano'],
    synopsis:
      'Ao voltar para a Coreia para recomeçar a vida, Seok-ryu reencontra o amigo de infância que conhece cada um dos seus momentos constrangedores.',
    totalEpisodes: 16,
    avgEpisodeMinutes: 68,
    rating: 4.4,
    ratingsCount: 278,
    streamingOn: ['Netflix'],
    posterGradient: ['#3B0F2B', '#FF2E74', '#FFB800'],
    posterAccent: '#FAF9FD',
    sealCounts: {
      conforto: 184,
      ost_impecavel: 92,
      plot_twist: 19,
      ressaca_dorameira: 77
    },
    episodes: makeEpisodes(16, 68, [
      'De volta ao bairro',
      'A reforma do quarto',
      'Segredos de família',
      'Caderno de receitas'
    ])
  },
  {
    id: 'ate-o-fim-da-lua',
    tmdbId: 200709,
    titlePt: 'Até o Fim da Lua',
    originalTitle: '长月烬明',
    originTag: 'C-Drama',
    year: 2023,
    status: 'Finalizado',
    genres: ['Xianxia', 'Fantasia', 'Romance'],
    synopsis:
      'Para impedir a ascensão de um soberano sombrio, Li Susu volta quinhentos anos no tempo e precisa lidar com o passado solitário dele.',
    totalEpisodes: 40,
    avgEpisodeMinutes: 48,
    rating: 4.7,
    ratingsCount: 365,
    streamingOn: ['Viki', 'Youku'],
    posterGradient: ['#190E36', '#5B21B6', '#FF2E74'],
    posterAccent: '#FFB800',
    sealCounts: {
      conforto: 24,
      ost_impecavel: 215,
      plot_twist: 289,
      ressaca_dorameira: 266
    },
    episodes: makeEpisodes(40, 48, [
      'Retorno de quinhentos anos',
      'O príncipe refém',
      'Sonho do dragão',
      'Juramento sob a lua'
    ])
  },
  {
    id: 'alice-in-borderland',
    tmdbId: 110316,
    titlePt: 'Alice in Borderland',
    originalTitle: '今際の国のアリス',
    originTag: 'J-Drama',
    year: 2020,
    status: 'Finalizado',
    genres: ['Suspense', 'Ficção Científica', 'Ação'],
    synopsis:
      'Arisu e dois amigos acordam em uma Tóquio vazia onde sobreviver depende de vencer jogos letais regidos por cartas de baralho.',
    totalEpisodes: 16,
    avgEpisodeMinutes: 50,
    rating: 4.7,
    ratingsCount: 510,
    streamingOn: ['Netflix'],
    posterGradient: ['#110F1A', '#991B1B', '#FFB800'],
    posterAccent: '#FF2E74',
    sealCounts: {
      conforto: 5,
      ost_impecavel: 112,
      plot_twist: 402,
      ressaca_dorameira: 184
    },
    episodes: makeEpisodes(16, 50, [
      'Três de Paus',
      'Cinco de Espadas',
      'Sete de Copas',
      'A Praia'
    ])
  }
];

export const INITIAL_USER_LIST: Record<string, UserDramaState> = {
  'quando-o-amor-floresce': {
    status: 'assistindo',
    watchedEpisodes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    myRating: 4.5,
    mySeals: ['ost_impecavel', 'conforto'],
    updatedAt: 'Hoje'
  },
  'amor-oculto': {
    status: 'assistindo',
    watchedEpisodes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    mySeals: ['conforto'],
    updatedAt: 'Ontem'
  },
  'pousando-no-amor': {
    status: 'concluido',
    watchedEpisodes: Array.from({ length: 16 }, (_, i) => i + 1),
    myRating: 5,
    mySeals: ['ost_impecavel', 'ressaca_dorameira'],
    updatedAt: 'Há 4 dias'
  },
  'first-love-hatsukoi': {
    status: 'concluido',
    watchedEpisodes: Array.from({ length: 9 }, (_, i) => i + 1),
    myRating: 4.5,
    mySeals: ['ost_impecavel'],
    updatedAt: 'Há 1 semana'
  },
  'alquimia-das-almas': {
    status: 'pausado',
    watchedEpisodes: [1, 2, 3, 4, 5, 6],
    mySeals: ['plot_twist'],
    updatedAt: 'Há 2 semanas'
  },
  '2gether-the-series': {
    status: 'quero_assistir',
    watchedEpisodes: [],
    mySeals: [],
    updatedAt: 'Há 3 dias'
  }
};

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    dramaId: 'quando-o-amor-floresce',
    authorName: 'Camila Sato',
    authorHandle: '@camilasato',
    authorAvatarColor: '#FF2E74',
    rating: 5,
    body: 'A fotografia das cenas nos anos 90 conversa com o presente de um jeito delicado. A trilha no piano dá vontade de ouvir o álbum inteiro depois de cada episódio.',
    seals: ['ost_impecavel', 'ressaca_dorameira'],
    hasSpoiler: false,
    createdAt: 'Há 3 horas',
    likes: 28
  },
  {
    id: 'rev-2',
    dramaId: 'quando-o-amor-floresce',
    authorName: 'Lívia Mendes',
    authorHandle: '@liviamaratonas',
    authorAvatarColor: '#6C47FF',
    rating: 4.5,
    body: 'No episódio 14, quando ela descobre a carta guardada no livro antigo, tudo que parecia mal-entendido finalmente fecha com coerência.',
    seals: ['conforto'],
    hasSpoiler: true,
    createdAt: 'Ontem',
    likes: 19
  },
  {
    id: 'rev-3',
    dramaId: 'pousando-no-amor',
    authorName: 'Bia Oliveira',
    authorHandle: '@biadoramas',
    authorAvatarColor: '#FFB800',
    rating: 5,
    body: 'O grupo de soldados rouba todas as cenas. Mesmo revendo anos depois, a química e a despedida na fronteira continuam funcionando.',
    seals: ['conforto', 'ost_impecavel', 'ressaca_dorameira'],
    hasSpoiler: false,
    createdAt: 'Há 2 dias',
    likes: 64
  }
];

export const INITIAL_REACTIONS: EpisodeReaction[] = [
  {
    id: 'react-1',
    dramaId: 'quando-o-amor-floresce',
    episodeNumber: 1,
    authorName: 'Ana Clara',
    authorHandle: '@anaclara_kd',
    authorAvatarColor: '#FF2E74',
    emoji: '🥹',
    body: 'O reencontro na escola dos filhos já entrega toda a tensão contida dos dois sem precisar de uma fala exagerada.',
    hasSpoiler: false,
    createdAt: 'Há 1 dia',
    likes: 14
  },
  {
    id: 'react-2',
    dramaId: 'quando-o-amor-floresce',
    episodeNumber: 11,
    authorName: 'Rafael Costa',
    authorHandle: '@rafacosta',
    authorAvatarColor: '#6C47FF',
    emoji: '🤯',
    body: 'Quando o Jae-hyun decide abrir mão da posição na empresa na frente do sogro, o ritmo do drama muda completamente.',
    hasSpoiler: true,
    createdAt: 'Há 5 horas',
    likes: 22
  },
  {
    id: 'react-3',
    dramaId: 'quando-o-amor-floresce',
    episodeNumber: 12,
    authorName: 'Mariana Luz',
    authorHandle: '@mariluz',
    authorAvatarColor: '#FFB800',
    emoji: '😭',
    body: 'A cena da estação de trem sob a chuva no final do episódio 12 merece prêmio só pela atuação silenciosa.',
    hasSpoiler: true,
    createdAt: 'Há 2 horas',
    likes: 31
  }
];

export const INITIAL_FEED: FeedActivity[] = [
  {
    id: 'feed-1',
    authorName: 'Camila Sato',
    authorHandle: '@camilasato',
    authorAvatarColor: '#FF2E74',
    following: true,
    type: 'resenha',
    dramaId: 'quando-o-amor-floresce',
    dramaTitle: 'Quando o Amor Floresce',
    originTag: 'K-Drama',
    text: 'A fotografia das cenas nos anos 90 conversa com o presente de um jeito delicado. A trilha no piano dá vontade de ouvir o álbum inteiro.',
    rating: 5,
    seals: ['ost_impecavel', 'ressaca_dorameira'],
    hasSpoiler: false,
    createdAt: 'Há 2 horas',
    likes: 28,
    likedByMe: false,
    commentsCount: 6
  },
  {
    id: 'feed-2',
    authorName: 'Rafael Costa',
    authorHandle: '@rafacosta',
    authorAvatarColor: '#6C47FF',
    following: true,
    type: 'maratonometro',
    dramaId: 'alquimia-das-almas',
    dramaTitle: 'Alquimia das Almas',
    originTag: 'K-Drama',
    text: 'O final do episódio 10 com a revelação no salão de Songrim me fez emendar mais dois episódios de madrugada.',
    hasSpoiler: true,
    episodeNumber: 10,
    createdAt: 'Há 5 horas',
    likes: 41,
    likedByMe: true,
    commentsCount: 11
  },
  {
    id: 'feed-3',
    authorName: 'Mariana Luz',
    authorHandle: '@mariluz',
    authorAvatarColor: '#FFB800',
    following: false,
    type: 'concluiu',
    dramaId: 'amor-oculto',
    dramaTitle: 'Amor Oculto',
    originTag: 'C-Drama',
    text: 'Terminei os 25 episódios com sorriso bobo do começo ao fim. Indicação certeira para quem quer um romance leve.',
    rating: 4.5,
    seals: ['conforto'],
    hasSpoiler: false,
    createdAt: 'Ontem',
    likes: 53,
    likedByMe: false,
    commentsCount: 9
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-1',
    type: 'episodio',
    title: 'Novo episódio disponível',
    body: 'O Amor Mora ao Lado recebeu o episódio 13 na grade sincronizada.',
    timeAgo: 'Há 20 min',
    read: false,
    dramaId: 'o-amor-mora-ao-lado'
  },
  {
    id: 'not-2',
    type: 'curtida',
    title: 'Camila Sato curtiu sua avaliação',
    body: 'Sua resenha de Pousando no Amor recebeu uma nova curtida.',
    timeAgo: 'Há 2 horas',
    read: false,
    dramaId: 'pousando-no-amor'
  },
  {
    id: 'not-3',
    type: 'conquista',
    title: 'Conquista desbloqueada',
    body: 'Você desbloqueou o selo Maratonista ao passar de 50 episódios assistidos.',
    timeAgo: 'Ontem',
    read: true
  },
  {
    id: 'not-4',
    type: 'seguidor',
    title: 'Lívia Mendes começou a seguir você',
    body: 'Vocês têm 3 doramas em comum na Minha Lista.',
    timeAgo: 'Há 2 dias',
    read: true
  }
];

export const INITIAL_CUSTOM_LISTS: CustomList[] = [
  {
    id: 'list-conforto',
    title: 'Para assistir com cobertor no domingo',
    description: 'Romances leves e trilhas que acalmam a semana.',
    isPublic: true,
    dramaIds: ['amor-oculto', '2gether-the-series', 'o-amor-mora-ao-lado']
  },
  {
    id: 'list-trilha',
    title: 'Trilhas sonoras inesquecíveis',
    description: 'Doramas que valem só pela playlist.',
    isPublic: true,
    dramaIds: ['quando-o-amor-floresce', 'first-love-hatsukoi', 'pousando-no-amor']
  }
];
