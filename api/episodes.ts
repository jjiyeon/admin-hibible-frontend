import { Episode, EpisodeListResponse, EpisodeContent } from "@/types";
import { mockEpisodes, mockEpisodeContents } from "@/lib/mockData";

// 페이지네이션 옵션
interface PaginationOptions {
  page: number;
  limit: number;
}

// 검색 옵션
interface SearchOptions extends PaginationOptions {
  searchTerm?: string;
  dateFrom?: string;
  dateTo?: string;
}

// 에피소드 목록 조회 Mock API
export async function getEpisodes(
  options: SearchOptions = { page: 1, limit: 10 }
): Promise<EpisodeListResponse> {
  const { page = 1, limit = 10, searchTerm, dateFrom, dateTo } = options;

  // 시뮬레이션: 네트워크 지연
  await new Promise((resolve) => setTimeout(resolve, 300));

  let filteredEpisodes = [...mockEpisodes];

  // 검색어 필터링
  if (searchTerm) {
    filteredEpisodes = filteredEpisodes.filter(
      (episode) =>
        episode.episodeNumber.toString().includes(searchTerm) ||
        episode.scripture.includes(searchTerm)
    );
  }

  // 날짜 필터링
  if (dateFrom) {
    filteredEpisodes = filteredEpisodes.filter(
      (episode) => episode.date >= dateFrom
    );
  }

  if (dateTo) {
    filteredEpisodes = filteredEpisodes.filter(
      (episode) => episode.date <= dateTo
    );
  }

  // 정렬: 에피소드 번호 내림차순
  filteredEpisodes.sort((a, b) => b.episodeNumber - a.episodeNumber);

  // 페이지네이션
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedEpisodes = filteredEpisodes.slice(startIndex, endIndex);

  return {
    data: paginatedEpisodes,
    total: filteredEpisodes.length,
    page,
    limit,
  };
}

// 에피소드 단일 조회 Mock API
export async function getEpisodeById(id: string): Promise<Episode | null> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const episode = mockEpisodes.find((ep) => ep.id === id);
  return episode || null;
}

// EpisodeContent 조회 (특정 에피소드의 모든 언어 콘텐츠)
export async function getEpisodeContents(
  episodeId: string
): Promise<EpisodeContent[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  return mockEpisodeContents.filter(
    (content) => content.episodeId === episodeId
  );
}

// EpisodeContent 단일 조회
export async function getEpisodeContentById(
  contentId: string
): Promise<EpisodeContent | null> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const content = mockEpisodeContents.find((c) => c.id === contentId);
  return content || null;
}

// EpisodeContent 생성
export async function createEpisodeContent(
  content: Omit<EpisodeContent, "id">
): Promise<EpisodeContent> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const newContent: EpisodeContent = {
    ...content,
    monthlyTopicTitle: content.monthlyTopicTitle || "",
    monthlyTopicBody: content.monthlyTopicBody || "",
    id: `c${Date.now()}`,
  };

  mockEpisodeContents.push(newContent);
  return newContent;
}

// EpisodeContent 수정
export async function updateEpisodeContent(
  contentId: string,
  updates: Partial<Omit<EpisodeContent, "id" | "episodeId">>
): Promise<EpisodeContent> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const index = mockEpisodeContents.findIndex((c) => c.id === contentId);
  if (index === -1) {
    throw new Error("EpisodeContent not found");
  }

  mockEpisodeContents[index] = {
    ...mockEpisodeContents[index],
    ...updates,
  };

  return mockEpisodeContents[index];
}

// EpisodeContent 삭제
export async function deleteEpisodeContent(contentId: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const index = mockEpisodeContents.findIndex((c) => c.id === contentId);
  if (index === -1) {
    throw new Error("EpisodeContent not found");
  }

  mockEpisodeContents.splice(index, 1);
}
