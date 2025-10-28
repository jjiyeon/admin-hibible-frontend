import { z } from "zod";

// EpisodeContent 폼 스키마
export const episodeContentSchema = z.object({
  languageCode: z.enum(["ko", "en", "ru", "ne"]),
  youtubeUrl: z
    .string()
    .min(1, "YouTube URL을 입력해주세요")
    .url("올바른 URL 형식이 아닙니다"),
  title: z.string().min(1, "제목을 입력해주세요"),
  monthlyTopicTitle: z.string().optional(),
  monthlyTopicBody: z.string().optional(),
  weekTopics: z.array(z.string()).length(5, "주간 주제를 5개 입력해주세요"),
});

export type EpisodeContentFormData = z.infer<typeof episodeContentSchema>;
