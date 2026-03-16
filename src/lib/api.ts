const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const API_PREFIX = process.env.NEXT_PUBLIC_API_PREFIX ?? "";

function authPath(): string {
  const path = API_PREFIX ? `${API_PREFIX}/auth` : "auth";
  return `${API_BASE}/${path}`;
}

/** POST /auth/signup - create account (role=user only) */
export interface SignupDto {
  user_name: string;
  email: string;
  password: string;
}

export async function signup(dto: SignupDto): Promise<{ message: string }> {
  const res = await fetch(`${authPath()}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(dto),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Signup failed (${res.status})`);
  }
  return res.json();
}

/** POST /auth/login */
export async function login(email: string, password: string): Promise<{
  token: string;
  user: { email_id: string; user_name: string; role: string };
}> {
  const res = await fetch(`${authPath()}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Login failed (${res.status})`);
  }
  return res.json();
}

function getAuthHeaders(): HeadersInit {
  let token: string | null = null;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("token");
    if (!token) {
      const match = document.cookie.match(/auth_token=([^;]+)/);
      if (match) token = decodeURIComponent(match[1]);
    }
  }

  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export interface AdminDashboardStats {
  totalUsers?: number;
  newUsers7d?: number;
  totalVideos?: number;
  totalTopics?: number;
  totalViews?: number;
  storageUsed?: number;
  storageUsedPercent?: number;
  userGrowth?: { month: string; users: number }[];
  uploads?: { week: string; uploads: number }[];
  topicVideos?: { topic: string; videos: number }[];
  viewsByDay?: { day: string; views: number }[];
  roleDistribution?: { name: string; value: number }[];
  storageBreakdown?: { name: string; value: number }[];
  /** Backend returns recentActivity; alias for compatibility */
  recentActivities?: { id: number; action: string; user: string; time: string }[];
  recentActivity?: { id: number; action: string; user: string; time: string }[];
  topVideos?: { id: string; title: string; views: number; topic: string }[];
}

export async function fetchAdminDashboardStats(): Promise<AdminDashboardStats> {
  const path = API_PREFIX ? `${API_PREFIX}/admin-dashboard/stats` : "admin-dashboard/stats";
  const res = await fetch(`${API_BASE}/${path}`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch stats (${res.status})`);
  }

  return res.json();
}

/** Topic - shape from GET /topics */
export interface Topic {
  id: string;
  name: string;
  description?: string;
  created_at?: string;
}

/** CreateTopicDto - for POST /topics */
export interface CreateTopicDto {
  name: string;
  description?: string;
}

function topicsPath(): string {
  const path = API_PREFIX ? `${API_PREFIX}/topics` : "topics";
  return `${API_BASE}/${path}`;
}

/** GET /topics - fetch all topics (no auth required) */
export async function fetchTopics(): Promise<Topic[]> {
  const res = await fetch(topicsPath(), {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch topics (${res.status})`);
  }
  return res.json();
}

/** POST /topics - create topic (auth required) */
export async function createTopic(dto: CreateTopicDto): Promise<Topic> {
  const res = await fetch(topicsPath(), {
    method: "POST",
    headers: getAuthHeaders(),
    credentials: "include",
    body: JSON.stringify(dto),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to create topic (${res.status})`);
  }
  return res.json();
}

/** PUT /topics/:id - update topic (auth required) */
export async function updateTopic(id: string, dto: { name?: string; description?: string }): Promise<Topic> {
  const res = await fetch(`${topicsPath()}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    credentials: "include",
    body: JSON.stringify(dto),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to update topic (${res.status})`);
  }
  return res.json();
}

/** DELETE /topics/:id - delete topic (auth required) */
export async function deleteTopic(id: string): Promise<{ message: string }> {
  const res = await fetch(`${topicsPath()}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to delete topic (${res.status})`);
  }
  return res.json();
}

/** Upload video via multipart - POST /videos/upload-file */
export interface UploadVideoParams {
  file: File;
  topic_id: string;
  title: string;
  description?: string;
  tryout_link?: string;
  is_active?: boolean;
}

function videosPath(): string {
  const path = API_PREFIX ? `${API_PREFIX}/videos` : "videos";
  return `${API_BASE}/${path}`;
}

export async function uploadVideo(params: UploadVideoParams): Promise<{
  message: string;
  fileName: string;
  etag: string;
  videoRecord: { id: string; title: string; topic_id: string } & Record<string, unknown>;
}> {
  const formData = new FormData();
  formData.append("file", params.file);
  formData.append("topic_id", params.topic_id);
  formData.append("title", params.title);
  if (params.description) formData.append("description", params.description);
  if (params.tryout_link) formData.append("tryout_link", params.tryout_link);
  formData.append("is_active", String(params.is_active ?? true));

  let token: string | null = null;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("token");
    if (!token) {
      const m = document.cookie.match(/auth_token=([^;]+)/);
      if (m) token = decodeURIComponent(m[1]);
    }
  }

  const headers: HeadersInit = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  // Do NOT set Content-Type for FormData; browser sets multipart boundary

  const res = await fetch(`${videosPath()}/upload-file`, {
    method: "POST",
    headers,
    credentials: "include",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Upload failed (${res.status})`);
  }
  return res.json();
}

/** Video from API (GET /videos/topic/:topicId or GET /videos/:id) */
export interface VideoFromApi {
  id: string;
  topic_id: string;
  title: string;
  description?: string;
  /** Object name in MinIO bucket (e.g. 1771226455940-video.mkv). Playback uses url from GET /videos/:id. */
  video_path: string;
  /** Presigned MinIO stream URL from GET /videos/:id. Always use this for playback; storage is MinIO. */
  url?: string;
  is_active?: boolean;
  created_at?: string;
  tryout_link?: string;
  /** From GET /videos/:id */
  like_count?: number;
  dislike_count?: number;
  user_reaction?: "like" | "dislike" | null;
}

/** Comment from API (GET /comments/:videoId) */
export interface CommentFromApi {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  user_name: string;
}

/** GET /videos/topic/:topicId - fetch videos for a topic (auth required) */
export async function fetchVideosByTopic(topicId: string): Promise<VideoFromApi[]> {
  const path = API_PREFIX ? `${API_PREFIX}/videos/topic` : "videos/topic";
  const res = await fetch(`${API_BASE}/${path}/${topicId}`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch videos (${res.status})`);
  }
  return res.json();
}

/** GET /videos/:id - fetch a single video by id (auth required) */
export async function fetchVideo(id: string): Promise<VideoFromApi> {
  const path = API_PREFIX ? `${API_PREFIX}/videos` : "videos";
  const res = await fetch(`${API_BASE}/${path}/${id}`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch video (${res.status})`);
  }
  return res.json();
}

/**
 * Playback URL for a video. Storage is MinIO; the backend returns a presigned URL in video.url.
 * Only use this if the API explicitly returns a full URL in video_path (e.g. legacy); otherwise rely on video.url.
 */
export function getVideoStreamUrl(videoPath: string): string {
  if (!videoPath) return "";
  if (videoPath.startsWith("http://") || videoPath.startsWith("https://")) return videoPath;
  return "";
}

/** PUT /videos/:id - update video metadata (auth required) */
export async function updateVideo(
  id: string,
  dto: { title?: string; description?: string; is_active?: boolean }
): Promise<VideoFromApi> {
  const path = API_PREFIX ? `${API_PREFIX}/videos` : "videos";
  const res = await fetch(`${API_BASE}/${path}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    credentials: "include",
    body: JSON.stringify(dto),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to update video (${res.status})`);
  }
  return res.json();
}

/** DELETE /videos/:id - delete video (auth required) */
export async function deleteVideo(id: string): Promise<{ message: string }> {
  const path = API_PREFIX ? `${API_PREFIX}/videos` : "videos";
  const res = await fetch(`${API_BASE}/${path}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to delete video (${res.status})`);
  }
  return res.json();
}

/** POST /videos/:id/reaction - set like or dislike (one per user) */
export async function setVideoReaction(
  videoId: string,
  reaction: "like" | "dislike"
): Promise<{ like_count: number; dislike_count: number; user_reaction: "like" | "dislike" | null }> {
  const path = API_PREFIX ? `${API_PREFIX}/videos` : "videos";
  const res = await fetch(`${API_BASE}/${path}/${videoId}/reaction`, {
    method: "POST",
    headers: getAuthHeaders(),
    credentials: "include",
    body: JSON.stringify({ reaction }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to set reaction (${res.status})`);
  }
  return res.json();
}

/** DELETE /videos/:id/reaction - remove like/dislike */
export async function removeVideoReaction(
  videoId: string
): Promise<{ like_count: number; dislike_count: number; user_reaction: null }> {
  const path = API_PREFIX ? `${API_PREFIX}/videos` : "videos";
  const res = await fetch(`${API_BASE}/${path}/${videoId}/reaction`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to remove reaction (${res.status})`);
  }
  return res.json();
}

export interface SearchLectureResult {
  segment_id: string;
  video_id: string;
  video_title: string;
  start_seconds: number;
  end_seconds: number;
  content: string;
  similarity: number;
}

export interface TranscriptSegment {
  id: string;
  segment_index: number;
  start_seconds: number;
  end_seconds: number;
  content: string;
}

export interface LectureTranscript {
  id: string;
  video_id: string;
  language?: string | null;
  duration_seconds?: number | null;
  full_text: string;
  segments: TranscriptSegment[];
}

export interface LectureChapter {
  id: string;
  chapter_index: number;
  title: string;
  summary: string;
  start_seconds: number;
  end_seconds?: number | null;
}

export interface LectureQuiz {
  id: string;
  question: string;
  options: string[];
  status: "draft" | "published";
  explanation?: string | null;
  created_at?: string;
  correct_option_index?: number;
}

export async function searchLectures(
  query: string,
  options?: { limit?: number; threshold?: number }
): Promise<SearchLectureResult[]> {
  const params = new URLSearchParams({ q: query });
  if (options?.limit != null) params.set("limit", String(options.limit));
  if (options?.threshold != null) params.set("threshold", String(options.threshold));
  const path = API_PREFIX ? `${API_PREFIX}/ai/search` : "ai/search";
  const res = await fetch(`${API_BASE}/${path}?${params.toString()}`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to search lectures (${res.status})`);
  }
  return res.json();
}

export async function fetchLectureTranscript(videoId: string): Promise<LectureTranscript | null> {
  const path = API_PREFIX ? `${API_PREFIX}/ai/videos` : "ai/videos";
  const res = await fetch(`${API_BASE}/${path}/${videoId}/transcript`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch transcript (${res.status})`);
  }
  return res.json();
}

export async function fetchLectureChapters(videoId: string): Promise<LectureChapter[]> {
  const path = API_PREFIX ? `${API_PREFIX}/ai/videos` : "ai/videos";
  const res = await fetch(`${API_BASE}/${path}/${videoId}/chapters`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch chapters (${res.status})`);
  }
  return res.json();
}

export async function fetchLectureQuizzes(
  videoId: string,
  options?: { publishedOnly?: boolean; status?: "draft" | "published" }
): Promise<LectureQuiz[]> {
  const path = API_PREFIX ? `${API_PREFIX}/ai/videos` : "ai/videos";
  const endpoint = options?.publishedOnly
    ? `${API_BASE}/${path}/${videoId}/quizzes/published`
    : `${API_BASE}/${path}/${videoId}/quizzes${options?.status ? `?status=${encodeURIComponent(options.status)}` : ""}`;
  const res = await fetch(endpoint, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch quizzes (${res.status})`);
  }
  return res.json();
}

export async function updateLectureQuizStatus(
  quizId: string,
  status: "draft" | "published"
): Promise<{ id: string; status: "draft" | "published" }> {
  const path = API_PREFIX ? `${API_PREFIX}/ai/quizzes` : "ai/quizzes";
  const res = await fetch(`${API_BASE}/${path}/${quizId}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    credentials: "include",
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to update quiz status (${res.status})`);
  }
  return res.json();
}

export async function submitLectureQuiz(
  videoId: string,
  answers: { quiz_id: string; selected_option_index: number }[]
): Promise<{
  total: number;
  correct: number;
  score_percent: number;
  results: Array<{
    quiz_id: string;
    question: string;
    selected_option_index: number;
    correct_option_index: number;
    is_correct: boolean;
    explanation?: string | null;
  }>;
}> {
  const path = API_PREFIX ? `${API_PREFIX}/ai/videos` : "ai/videos";
  const res = await fetch(`${API_BASE}/${path}/${videoId}/quizzes/submit`, {
    method: "POST",
    headers: getAuthHeaders(),
    credentials: "include",
    body: JSON.stringify({ answers }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to submit quiz (${res.status})`);
  }
  return res.json();
}

export async function fetchAiProcessingStatus(videoId: string): Promise<{
  video_id: string;
  status: "queued" | "processing" | "completed" | "failed" | "not_started";
  error_message?: string | null;
}> {
  const path = API_PREFIX ? `${API_PREFIX}/ai/videos` : "ai/videos";
  const res = await fetch(`${API_BASE}/${path}/${videoId}/status`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch AI status (${res.status})`);
  }
  return res.json();
}

export async function retryAiProcessing(
  videoId: string,
  objectName: string
): Promise<{ message: string; videoId: string }> {
  const path = API_PREFIX ? `${API_PREFIX}/ai/videos` : "ai/videos";
  const url = `${API_BASE}/${path}/${videoId}/reprocess?objectName=${encodeURIComponent(objectName)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to retry AI processing (${res.status})`);
  }
  return res.json();
}

function commentsPath(): string {
  const path = API_PREFIX ? `${API_PREFIX}/comments` : "comments";
  return `${API_BASE}/${path}`;
}

/** GET /comments/:videoId - fetch comments for a video */
export async function fetchComments(videoId: string): Promise<CommentFromApi[]> {
  const res = await fetch(`${commentsPath()}/${videoId}`, {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to fetch comments (${res.status})`);
  }
  return res.json();
}

/** POST /comments/:videoId - add a comment */
export async function addComment(
  videoId: string,
  content: string
): Promise<CommentFromApi> {
  const res = await fetch(`${commentsPath()}/${videoId}`, {
    method: "POST",
    headers: getAuthHeaders(),
    credentials: "include",
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || `Failed to add comment (${res.status})`);
  }
  const data = await res.json();
  return {
    id: data.id,
    content: data.content,
    created_at: data.created_at,
    user_id: data.user_id,
    user_name: data.user_name ?? "User",
  };
}
