"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PlayCircle,
  Tag,
  User,
  ChevronLeft,
  FolderOpen,
  PlusCircle,
  Edit,
  Trash2,
  X,
  Loader2,
} from "lucide-react";
import {
  fetchTopics,
  fetchVideosByTopic,
  fetchAiProcessingStatus,
  updateTopic,
  deleteTopic,
  updateVideo,
  deleteVideo,
  type Topic as ApiTopic,
  type VideoFromApi,
} from "@/lib/api";

type Video = {
  id: string;
  title: string;
  uploader: string;
  time: string;
  thumbnail: string;
  aiStatus: "queued" | "processing" | "completed" | "failed" | "not_started";
};

type Topic = {
  id: string;
  name: string;
  thumbnail?: string;
  videos: Video[];
};

function formatTime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString();
}

function mapApiVideoToVideo(v: VideoFromApi): Video {
  return {
    id: v.id,
    title: v.title,
    uploader: "Admin",
    time: formatTime(v.created_at),
    thumbnail: "", // backend has no thumbnail; placeholder handled in UI
    aiStatus: "not_started",
  };
}

export default function AdminTopicsPage() {
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [topicVideos, setTopicVideos] = useState<Video[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [showEditTopicModal, setShowEditTopicModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [editTopicName, setEditTopicName] = useState("");
  const [editTopicSaving, setEditTopicSaving] = useState(false);
  const [deleteTopicId, setDeleteTopicId] = useState<string | null>(null);
  const [showEditVideoModal, setShowEditVideoModal] = useState(false);
  const [editVideo, setEditVideo] = useState<Video | null>(null);
  const [editVideoTitle, setEditVideoTitle] = useState("");
  const [editVideoSaving, setEditVideoSaving] = useState(false);
  const [editVideoError, setEditVideoError] = useState<string | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<Video | null>(null);
  const [deleteVideoLoading, setDeleteVideoLoading] = useState(false);
  const [deleteVideoError, setDeleteVideoError] = useState<string | null>(null);

  useEffect(() => {
    fetchTopics()
      .then((data: ApiTopic[]) => {
        setTopics(
          data.map((t) => ({ id: t.id, name: t.name, thumbnail: undefined, videos: [] }))
        );
        setTopicsError(null);
      })
      .catch((err) => {
        setTopicsError(err instanceof Error ? err.message : "Failed to load topics");
        setTopics([]);
      })
      .finally(() => setTopicsLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedTopic) {
      setTopicVideos([]);
      return;
    }
    setVideosLoading(true);
    fetchVideosByTopic(selectedTopic.id)
      .then(async (data) => {
        const base = data.map(mapApiVideoToVideo);
        const withStatus = await Promise.all(
          base.map(async (video) => {
            try {
              const status = await fetchAiProcessingStatus(video.id);
              return { ...video, aiStatus: status.status };
            } catch {
              return video;
            }
          }),
        );
        setTopicVideos(withStatus);
      })
      .catch(() => setTopicVideos([]))
      .finally(() => setVideosLoading(false));
  }, [selectedTopic?.id]);

  const videos = topicVideos;

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
      >
        <div className="flex flex-col gap-4">
          {selectedTopic ? (
            <button
              type="button"
              onClick={() => setSelectedTopic(null)}
              className="flex items-center gap-2 text-white/60 hover:text-white text-sm font-medium w-fit transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to topics
            </button>
          ) : null}
          <div>
            <h1 className="text-2xl font-bold text-white">
              {selectedTopic ? selectedTopic.name : "Topics"}
            </h1>
            <p className="text-white/50 text-sm mt-1">
              {selectedTopic
                ? `${videos.length} video${videos.length === 1 ? "" : "s"} in this topic`
                : "Select a topic to manage its videos"}
            </p>
          </div>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => router.push("/admin/upload")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold px-5 py-2.5 shadow-lg shadow-violet-600/25 transition-colors w-fit flex-shrink-0"
        >
          <PlusCircle className="w-5 h-5" /> Upload video
        </motion.button>
      </motion.div>

      {/* Topics view */}
      {!selectedTopic && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {topicsLoading ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-16 flex flex-col items-center justify-center gap-3 text-white/50">
              <Loader2 className="w-10 h-10 animate-spin text-violet-400" />
              Loading topics...
            </div>
          ) : topicsError ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-16 text-center text-red-400">
              {topicsError}
            </div>
          ) : topics.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-16 text-center">
              <FolderOpen className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-white/50">No topics yet</p>
              <p className="text-white/40 text-sm mt-1">
                Topics will appear here when they are available
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence>
                {topics.map((topic: Topic, i: number) => (
                  <motion.div
                    key={topic.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, delay: i * 0.03 }}
                    className="group relative rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden hover:border-violet-500/30 hover:bg-white/[0.06] transition-all duration-300"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      className="w-full text-left"
                    >
                      <div className="relative aspect-video overflow-hidden bg-white/5">
                        {topic.thumbnail ? (
                          <img
                            src={topic.thumbnail}
                            alt=""
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FolderOpen className="w-16 h-16 text-white/20 group-hover:text-violet-500/30 transition-colors" />
                          </div>
                        )}
                        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTopic(topic);
                              setEditTopicName(topic.name);
                              setShowEditTopicModal(true);
                            }}
                            className="p-2 rounded-lg bg-black/60 backdrop-blur-sm hover:bg-violet-600/80 text-white transition-colors"
                            aria-label="Edit topic"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const topicId = topic.id;
                              if (confirm(`Delete topic "${topic.name}"? Videos in this topic will also be deleted.`)) {
                                setDeleteTopicId(topicId);
                                deleteTopic(topicId)
                                  .then(() => {
                                    setTopics((prev) => prev.filter((t) => t.id !== topicId));
                                    setSelectedTopic((current) => (current?.id === topicId ? null : current));
                                  })
                                  .catch((err) => alert(err instanceof Error ? err.message : "Failed to delete topic"))
                                  .finally(() => setDeleteTopicId(null));
                              }
                            }}
                            disabled={deleteTopicId === topic.id}
                            className="p-2 rounded-lg bg-black/60 backdrop-blur-sm hover:bg-red-600/80 text-white transition-colors disabled:opacity-50"
                            aria-label="Delete topic"
                          >
                            {deleteTopicId === topic.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-white group-hover:text-violet-300 transition-colors flex items-center gap-2">
                          <Tag className="w-4 h-4 text-violet-400 flex-shrink-0" />
                          {topic.name}
                        </h3>
                        <p className="text-white/50 text-sm mt-1">
                          Select to view videos
                        </p>
                      </div>
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      )}

      {/* Videos view (when topic selected) */}
      <AnimatePresence mode="wait">
        {selectedTopic && (
          <motion.div
            key={selectedTopic.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {videosLoading ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 flex flex-col items-center justify-center gap-3 text-white/50">
                <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
                Loading videos...
              </div>
            ) : videos.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center">
                <PlayCircle className="w-10 h-10 text-white/20 mx-auto mb-3" />
                <p className="text-white/50">No videos in this topic</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {videos.map((video, i) => (
                  <motion.div
                    key={video.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.03 }}
                    className="group relative rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden hover:border-violet-500/30 hover:bg-white/[0.06] transition-all duration-300"
                  >
                    <Link href={`/admin/videos/${video.id}`} className="block">
                      <div className="relative aspect-video overflow-hidden bg-white/5">
                        {video.thumbnail ? (
                          <img
                            src={video.thumbnail}
                            alt=""
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <PlayCircle className="w-12 h-12 text-white/20" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-violet-600/90 flex items-center justify-center shadow-lg">
                            <PlayCircle className="w-7 h-7 text-white ml-1" fill="currentColor" />
                          </div>
                        </div>
                        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setEditVideo(video);
                              setEditVideoTitle(video.title);
                              setEditVideoError(null);
                              setShowEditVideoModal(true);
                            }}
                            className="p-2 rounded-lg bg-black/60 backdrop-blur-sm hover:bg-violet-600/80 text-white transition-colors"
                            aria-label="Edit video"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setVideoToDelete(video);
                              setDeleteVideoError(null);
                            }}
                            className="p-2 rounded-lg bg-black/60 backdrop-blur-sm hover:bg-red-600/80 text-white transition-colors"
                            aria-label="Delete video"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-white truncate group-hover:text-violet-300 transition-colors">
                          {video.title}
                        </h3>
                        <p className="text-white/50 text-sm mt-1 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 flex-shrink-0" />
                          {video.uploader} · {video.time}
                        </p>
                        <p className="mt-2">
                          <span
                            className={`text-xs px-2 py-1 rounded-full border ${
                              video.aiStatus === "completed"
                                ? "text-emerald-300 border-emerald-500/40 bg-emerald-500/10"
                                : video.aiStatus === "failed"
                                  ? "text-red-300 border-red-500/40 bg-red-500/10"
                                  : "text-amber-300 border-amber-500/40 bg-amber-500/10"
                            }`}
                          >
                            AI: {video.aiStatus}
                          </span>
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Topic Modal */}
      <AnimatePresence>
        {showEditTopicModal && editingTopic && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => !editTopicSaving && setShowEditTopicModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl border border-white/10 bg-[#0a0a0f] p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Edit topic</h2>
                <button
                  type="button"
                  onClick={() => !editTopicSaving && setShowEditTopicModal(false)}
                  disabled={editTopicSaving}
                  className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={editTopicName}
                onChange={(e) => setEditTopicName(e.target.value)}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 mb-4"
                placeholder="Topic name"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => !editTopicSaving && setShowEditTopicModal(false)}
                  disabled={editTopicSaving}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={editTopicSaving || !editTopicName.trim()}
                  onClick={async () => {
                    if (!editTopicName.trim() || !editingTopic) return;
                    setEditTopicSaving(true);
                    try {
                      const updated = await updateTopic(editingTopic.id, { name: editTopicName.trim() });
                      setTopics((prev) => prev.map((t) => (t.id === editingTopic.id ? { ...t, name: updated.name } : t)));
                      if (selectedTopic?.id === editingTopic.id) setSelectedTopic({ ...selectedTopic, name: updated.name });
                      setShowEditTopicModal(false);
                      setEditingTopic(null);
                    } catch (err) {
                      alert(err instanceof Error ? err.message : "Failed to update topic");
                    } finally {
                      setEditTopicSaving(false);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {editTopicSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Video Modal */}
      <AnimatePresence>
        {showEditVideoModal && editVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => !editVideoSaving && setShowEditVideoModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl border border-white/10 bg-[#0a0a0f] p-6 w-full max-w-lg shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Edit video</h2>
                <button
                  type="button"
                  onClick={() => !editVideoSaving && setShowEditVideoModal(false)}
                  disabled={editVideoSaving}
                  className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={editVideoTitle}
                onChange={(e) => setEditVideoTitle(e.target.value)}
                placeholder="Video title"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 mb-3"
              />
              {editVideoError && (
                <p className="text-red-400 text-sm mb-3" role="alert">
                  {editVideoError}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => !editVideoSaving && setShowEditVideoModal(false)}
                  disabled={editVideoSaving}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={editVideoSaving || !editVideoTitle.trim()}
                  onClick={async () => {
                    if (!editVideoTitle.trim() || !editVideo) return;
                    setEditVideoSaving(true);
                    setEditVideoError(null);
                    try {
                      await updateVideo(editVideo.id, { title: editVideoTitle.trim() });
                      setTopicVideos((prev) =>
                        prev.map((v) => (v.id === editVideo.id ? { ...v, title: editVideoTitle.trim() } : v))
                      );
                      setShowEditVideoModal(false);
                      setEditVideo(null);
                    } catch (err) {
                      setEditVideoError(err instanceof Error ? err.message : "Failed to update video");
                    } finally {
                      setEditVideoSaving(false);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {editVideoSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Video Confirmation Modal */}
      <AnimatePresence>
        {videoToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => !deleteVideoLoading && setVideoToDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl border border-white/10 bg-[#0a0a0f] p-6 w-full max-w-md shadow-2xl text-center"
            >
              <div className="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-7 h-7 text-red-400" />
              </div>
              <h2 className="text-lg font-semibold text-white mb-1">Delete video?</h2>
              <p className="text-white/60 text-sm mb-1">This cannot be undone.</p>
              <p className="text-white/90 font-medium truncate px-2 mb-4" title={videoToDelete.title}>
                &ldquo;{videoToDelete.title}&rdquo;
              </p>
              {deleteVideoError && (
                <p className="text-red-400 text-sm mb-3" role="alert">
                  {deleteVideoError}
                </p>
              )}
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => !deleteVideoLoading && setVideoToDelete(null)}
                  disabled={deleteVideoLoading}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteVideoLoading}
                  onClick={async () => {
                    if (!videoToDelete) return;
                    setDeleteVideoLoading(true);
                    setDeleteVideoError(null);
                    try {
                      await deleteVideo(videoToDelete.id);
                      setTopicVideos((prev) => prev.filter((v) => v.id !== videoToDelete.id));
                      setVideoToDelete(null);
                    } catch (err) {
                      setDeleteVideoError(err instanceof Error ? err.message : "Failed to delete video");
                    } finally {
                      setDeleteVideoLoading(false);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {deleteVideoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
