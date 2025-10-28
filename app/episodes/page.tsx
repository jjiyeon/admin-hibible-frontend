"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEpisodes } from "@/api/episodes";
import { Episode } from "@/types";
import { useRouter } from "next/navigation";

export default function EpisodesPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const limit = 10;

  const { data, isLoading, error } = useQuery({
    queryKey: ["episodes", page, limit, searchTerm, dateFrom, dateTo],
    queryFn: () =>
      getEpisodes({
        page,
        limit,
        searchTerm: searchTerm || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      }),
  });

  const handleSearch = () => {
    setPage(1); // 검색 시 첫 페이지로 리셋
  };

  const handleEpisodeClick = (id: string) => {
    router.push(`/episodes/${id}`);
  };

  if (error) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">에러가 발생했습니다: {String(error)}</p>
          </div>
        </div>
      </div>
    );
  }

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            에피소드 관리
          </h1>
          <p className="text-gray-600">에피소드 목록을 조회하고 관리합니다.</p>
        </div>

        {/* 검색 영역 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">검색</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* 검색어 입력 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                검색어
              </label>
              <input
                type="text"
                placeholder="에피소드 번호 또는 성경 말씀"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* 날짜 시작 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                시작일
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* 날짜 종료 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                종료일
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* 검색 버튼 */}
            <div className="flex items-end">
              <button
                onClick={handleSearch}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                검색
              </button>
            </div>
          </div>
        </div>

        {/* 목록 영역 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* 테이블 헤더 */}
          <div className="bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-12 gap-4 px-6 py-4">
              <div className="col-span-2 font-semibold text-gray-700">
                에피소드 번호
              </div>
              <div className="col-span-3 font-semibold text-gray-700">
                성경 말씀
              </div>
              <div className="col-span-2 font-semibold text-gray-700">날짜</div>
              <div className="col-span-3 font-semibold text-gray-700">
                생성일
              </div>
              <div className="col-span-2 font-semibold text-gray-700">
                수정일
              </div>
            </div>
          </div>

          {/* 로딩 상태 */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-gray-500">로딩 중...</div>
            </div>
          )}

          {/* 목록 */}
          {!isLoading && data && data.data.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <div className="text-gray-500">조회된 에피소드가 없습니다.</div>
            </div>
          )}

          {/* 에피소드 행 */}
          {!isLoading &&
            data &&
            data.data.map((episode: Episode) => (
              <div
                key={episode.id}
                onClick={() => handleEpisodeClick(episode.id)}
                className="border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition-colors"
              >
                <div className="grid grid-cols-12 gap-4 px-6 py-4">
                  <div className="col-span-2 text-gray-900 font-medium">
                    #{episode.episodeNumber}
                  </div>
                  <div className="col-span-3 text-gray-700">
                    {episode.scripture}
                  </div>
                  <div className="col-span-2 text-gray-600">{episode.date}</div>
                  <div className="col-span-3 text-gray-500 text-sm">
                    {new Date(episode.createdAt).toLocaleString("ko-KR")}
                  </div>
                  <div className="col-span-2 text-gray-500 text-sm">
                    {new Date(episode.updatedAt).toLocaleString("ko-KR")}
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* 페이지네이션 */}
        {!isLoading && data && totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-gray-700">
              전체 {data.total}개 중 {(page - 1) * limit + 1} -{" "}
              {Math.min(page * limit, data.total)} 표시
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                이전
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`px-4 py-2 border rounded-md ${
                      page === pageNum
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                다음
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
