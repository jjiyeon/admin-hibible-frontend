# PRD — Episode Multilingual Admin MVP

버전: v1.0 / 대상: 관리자 전용 웹서비스
개발: Cursor / Lovable Agent 기반 자동 개발을 고려한 요구사항

---

## 🎯 제품 목표

- 기존 Next.js 13 기반의 불편한 CMS를 개선
- 다국어(한국어/영어/러시아/네팔) 컨텐츠를 구조화하여 쉽고 빠르게 관리
- 파일(색칠공부/예배후 활동) 업로드/관리 UX 개선
- 페이지네이션/검색/폼 검증 강화

---

## ✨ 핵심 기능 (MVP 범위)

### 1) 인증 & 권한

- 관리자 로그인 (이메일/비밀번호)
- 로그인 사용자만 접근 가능

### 2) 에피소드 관리

#### 데이터 항목

- episodeNumber (정수)
- scripture (문자열)
- date (YYYY-MM-DD)
- createdAt
- updatedAt

#### 기능

- 목록 보기(페이지네이션)
- 신규 등록 / 수정 / 삭제
- 검색: episodeNumber / 날짜 기준
- 행 클릭 시 상세 페이지 이동

### 3) 언어별 콘텐츠 관리

#### 데이터 항목

- languageCode (ko/en/ru/ne)
- youtubeUrl
- title
- monthlyTopicTitle
- monthlyTopicBody (에디터: 텍스트 에어리어)
- weekTopics[1~5] (문자열)

#### 기능

- Episode 상세에서 언어별 카드(탭) 관리
- 신규 등록 / 수정 / 삭제
- 임시저장(자동저장 아님)
- 기본 유효성 검증:
  - youtubeUrl은 URL 형식
  - title 필수
  - languageCode 필수
  - episodeId 연계 필수

### 4) 파일 관리

#### 데이터 항목

- EpisodeContentId와 연동
- fileType: enum {coloring, postWorship}
- storageUrl, filename, size, mimeType

#### 기능

- drag & drop 업로드 (다중 가능)
- 파일 미리보기 링크 제공
- 삭제 가능
- 용량 제한: 20MB/파일
- 업로드 중 로딩 UI 표시

---

## 📐 기술 요구사항 (MVP)

### 프론트엔드

- Next.js 13+ (App Router)
- TypeScript / TailwindCSS
- React Hook Form + Zod
- TanStack Query (서버 상태 캐싱)

### 백엔드

- Supabase (DB + Auth + Storage)
- JWT 기반 인증

### UX 키포인트

- 부족한 필드(미등록 컨텐츠) 시 상태 시각화
- 리스트 → 상세 → 언어관리 흐름 단순화
- 에러 메시지 명확하게(입력 필드별 표시)

---

## 📊 데이터 모델 (ERD)

```xml
<erd>
  <table name="Episode">
    <column name="id" type="uuid" pk="true"/>
    <column name="episodeNumber" type="integer" unique="true"/>
    <column name="scripture" type="text"/>
    <column name="date" type="date"/>
  </table>

  <table name="EpisodeContent">
    <column name="id" type="uuid" pk="true"/>
    <column name="episodeId" type="uuid" fk="Episode.id"/>
    <column name="languageCode" type="varchar(5)"/>
    <column name="youtubeUrl" type="text"/>
    <column name="title" type="text"/>
    <column name="monthlyTopicTitle" type="text"/>
    <column name="monthlyTopicBody" type="text"/>
    <column name="weekTopics" type="jsonb"/>
  </table>

  <table name="EpisodeFile">
    <column name="id" type="uuid" pk="true"/>
    <column name="episodeContentId" type="uuid" fk="EpisodeContent.id"/>
    <column name="fileType" type="enum(coloring, postWorship)"/>
    <column name="storageUrl" type="text"/>
    <column name="filename" type="text"/>
    <column name="size" type="integer"/>
    <column name="mimeType" type="text"/>
  </table>
</erd>
```
