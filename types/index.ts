// Episode 타입
export interface Episode {
  id: string;
  episodeNumber: number;
  scripture: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

// EpisodeContent 타입
export interface EpisodeContent {
  id: string;
  episodeId: string;
  languageCode: "ko" | "en" | "ru" | "ne";
  youtubeUrl: string;
  title: string;
  monthlyTopicTitle?: string;
  monthlyTopicBody?: string;
  weekTopics: string[];
}

// EpisodeFile 타입
export interface EpisodeFile {
  id: string;
  episodeContentId: string;
  fileType: "coloring" | "postWorship";
  storageUrl: string;
  filename: string;
  size: number;
  mimeType: string;
}

// API 응답 타입
export interface EpisodeListResponse {
  data: Episode[];
  total: number;
  page: number;
  limit: number;
}
