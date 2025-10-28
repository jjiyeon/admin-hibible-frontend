"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getEpisodeById,
  getEpisodeContents,
  createEpisodeContent,
  updateEpisodeContent,
} from "@/api/episodes";
import { EpisodeContent } from "@/types";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  episodeContentSchema,
  EpisodeContentFormData,
} from "@/lib/validations";

export default function EpisodeDetailPage() {
  const params = useParams();
  const episodeId = params.id as string;

  // 에피소드 정보 조회
  const { data: episode, isLoading: episodeLoading } = useQuery({
    queryKey: ["episode", episodeId],
    queryFn: () => getEpisodeById(episodeId),
  });

  // 에피소드 콘텐츠 조회
  const { data: contents = [], isLoading: contentsLoading } = useQuery({
    queryKey: ["episode-contents", episodeId],
    queryFn: () => getEpisodeContents(episodeId),
  });

  const [selectedLanguage, setSelectedLanguage] = useState<string>("ko");
  const queryClient = useQueryClient();

  // 폼 상태 관리
  const form = useForm<EpisodeContentFormData>({
    resolver: zodResolver(episodeContentSchema),
    defaultValues: {
      languageCode: "ko",
      youtubeUrl: "",
      title: "",
      monthlyTopicTitle: "",
      monthlyTopicBody: "",
      weekTopics: ["", "", "", "", ""],
    },
  });

  // 콘텐츠 생성 mutation
  const createMutation = useMutation({
    mutationFn: createEpisodeContent,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["episode-contents", episodeId],
      });
      form.reset();
    },
  });

  // 콘텐츠 수정 mutation
  const updateMutation = useMutation({
    mutationFn: ({
      contentId,
      data,
    }: {
      contentId: string;
      data: Partial<Omit<EpisodeContent, "id" | "episodeId">>;
    }) => updateEpisodeContent(contentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["episode-contents", episodeId],
      });
    },
  });

  const selectedContent = contents.find(
    (c) => c.languageCode === selectedLanguage
  );

  const onSubmit = (data: EpisodeContentFormData) => {
    if (selectedContent) {
      // 수정
      updateMutation.mutate({
        contentId: selectedContent.id,
        data,
      });
    } else {
      // 생성
      createMutation.mutate({
        ...data,
        episodeId,
      });
    }
  };

  // 언어 변경 시 폼 데이터 업데이트
  useEffect(() => {
    const content = contents.find((c) => c.languageCode === selectedLanguage);
    if (content) {
      form.reset({
        languageCode: content.languageCode,
        youtubeUrl: content.youtubeUrl,
        title: content.title,
        monthlyTopicTitle: content.monthlyTopicTitle,
        monthlyTopicBody: content.monthlyTopicBody,
        weekTopics: content.weekTopics,
      });
    } else {
      form.reset({
        languageCode: selectedLanguage as "ko" | "en" | "ru" | "ne",
        youtubeUrl: "",
        title: "",
        monthlyTopicTitle: "",
        monthlyTopicBody: "",
        weekTopics: ["", "", "", "", ""],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLanguage]);

  if (episodeLoading) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">로딩 중...</div>
      </div>
    );
  }

  if (!episode) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">에피소드를 찾을 수 없습니다.</p>
          </div>
        </div>
      </div>
    );
  }

  const languages = ["ko", "en", "ru", "ne"];
  const languageLabels: Record<string, string> = {
    ko: "한국어",
    en: "English",
    ru: "Русский",
    ne: "नेपाली",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Link
            href="/episodes"
            className="text-blue-600 hover:text-blue-700 mb-4 inline-block"
          >
            ← 목록으로 돌아가기
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                에피소드 #{episode.episodeNumber}
              </h1>
              <p className="text-gray-600">{episode.scripture}</p>
              <p className="text-gray-500 text-sm mt-1">{episode.date}</p>
            </div>
          </div>
        </div>

        {/* 언어 탭 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            언어별 콘텐츠 관리
          </h2>
          <div className="flex gap-2">
            {languages.map((lang) => {
              const content = contents.find((c) => c.languageCode === lang);
              return (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-4 py-2 rounded-md font-medium transition-colors ${
                    selectedLanguage === lang
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {languageLabels[lang]}
                  {content && <span className="ml-2 text-xs">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* 콘텐츠 폼 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {contentsLoading ? (
            <div className="text-center py-8">로딩 중...</div>
          ) : selectedContent ? (
            <div>
              <h3 className="text-xl font-semibold mb-4">
                {languageLabels[selectedLanguage]} 콘텐츠 수정
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    제목 *
                  </label>
                  <input
                    type="text"
                    value={selectedContent.title}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    YouTube URL *
                  </label>
                  <input
                    type="url"
                    value={selectedContent.youtubeUrl}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    월간 주제 제목
                  </label>
                  <input
                    type="text"
                    value={selectedContent.monthlyTopicTitle}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    월간 주제 본문
                  </label>
                  <textarea
                    value={selectedContent.monthlyTopicBody}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    주간 주제 (5개)
                  </label>
                  <div className="space-y-2">
                    {selectedContent.weekTopics.map((topic, index) => (
                      <input
                        key={index}
                        type="text"
                        value={topic}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        readOnly
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">
                {languageLabels[selectedLanguage]} 콘텐츠가 아직 등록되지
                않았습니다.
              </p>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                콘텐츠 등록하기
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
