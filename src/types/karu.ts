export type OriginTag = 'K-Drama' | 'C-Drama' | 'J-Drama' | 'T-Drama';

export type ListStatus =
  | 'assistindo'
  | 'quero_assistir'
  | 'concluido'
  | 'pausado'
  | 'abandonado';

export type SealId =
  | 'conforto'
  | 'ost_impecavel'
  | 'plot_twist'
  | 'ressaca_dorameira';

export type BadgeId =
  | 'maratonista'
  | 'favorito'
  | 'social'
  | 'conquista';

export type NavSection =
  | 'inicio'
  | 'minha_lista'
  | 'comunidade'
  | 'maratonometro'
  | 'explorar'
  | 'notificacoes';

export interface Episode {
  number: number;
  title: string;
  durationMinutes: number;
}

export interface Review {
  id: string;
  dramaId: string;
  authorName: string;
  authorHandle: string;
  authorAvatarColor: string;
  rating: number;
  body: string;
  seals: SealId[];
  hasSpoiler: boolean;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
}

export interface EpisodeReaction {
  id: string;
  dramaId: string;
  episodeNumber: number;
  authorName: string;
  authorHandle: string;
  authorAvatarColor: string;
  emoji: string;
  body: string;
  hasSpoiler: boolean;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
}

export interface Drama {
  id: string;
  tmdbId: number;
  titlePt: string;
  originalTitle: string;
  originTag: OriginTag;
  year: number;
  status: 'Finalizado' | 'Em exibição';
  genres: string[];
  synopsis: string;
  totalEpisodes: number;
  avgEpisodeMinutes: number;
  rating: number;
  ratingsCount: number;
  streamingOn: string[];
  posterGradient: [string, string, string];
  posterAccent: string;
  posterUrl?: string;
  featured?: boolean;
  trendingRank?: number;
  sealCounts: Record<SealId, number>;
  episodes: Episode[];
}

export interface UserDramaState {
  status: ListStatus;
  watchedEpisodes: number[];
  myRating?: number;
  mySeals: SealId[];
  updatedAt: string;
}

export interface FeedActivity {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatarColor: string;
  following: boolean;
  type: 'concluiu' | 'resenha' | 'selo' | 'maratonometro';
  dramaId: string;
  dramaTitle: string;
  originTag: OriginTag;
  text: string;
  rating?: number;
  seals?: SealId[];
  hasSpoiler: boolean;
  episodeNumber?: number;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
  commentsCount: number;
}

export interface NotificationItem {
  id: string;
  type: 'seguidor' | 'curtida' | 'episodio' | 'conquista';
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
  dramaId?: string;
}

export interface CustomList {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  dramaIds: string[];
}
