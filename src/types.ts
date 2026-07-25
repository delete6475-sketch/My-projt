export interface Donghua {
  id: string;
  title: string;
  chineseTitle?: string;
  genre: string;
  rating: string;
  status: string;
  description: string;
  episodesCount: number;
  audioLanguages: string[];
  embedUrl: string;
  downloadUrl: string;
  image: string;
  episodes: Episode[];
}

export interface Episode {
  id: number;
  title: string;
  embedUrl: string;
  downloadUrl: string;
  isVip: boolean;
  duration?: string;
}

export interface Novel {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  synopsis: string;
  chapters: NovelChapter[];
}

export interface NovelChapter {
  chapterNumber: number;
  title: string;
  content: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  isThinking?: boolean;
}
