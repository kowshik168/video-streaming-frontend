"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { PlayCircle, Tag, User, ChevronLeft, FolderOpen, Loader2 } from "lucide-react";
import { fetchTopics, fetchVideosByTopic, type Topic as ApiTopic, type VideoFromApi } from "@/lib/api";

type Video = {
  id: string;
  title: string;
  uploader: string;
  time: string;
  thumbnail: string;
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
    thumbnail: "",
  };
}

export default function UserTopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [topicVideos, setTopicVideos] = useState<Video[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);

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
      .then((data) => setTopicVideos(data.map(mapApiVideoToVideo)))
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
        className="flex flex-col gap-4"
      >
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
            {selectedTopic ? selectedTopic.name : "Explore topics"}
          </h1>
          <p className="text-white/50 text-sm mt-1">
            {selectedTopic
              ? `${videos.length} video${videos.length === 1 ? "" : "s"} in this topic`
              : "Select a topic to see its videos"}
          </p>
        </div>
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
                {topics.map((topic, i) => (
                  <motion.button
                    key={topic.id}
                    type="button"
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, delay: i * 0.03 }}
                    onClick={() => setSelectedTopic(topic)}
                    className="group text-left rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden hover:border-violet-500/30 hover:bg-white/[0.06] transition-all duration-300"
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
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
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
                  </motion.button>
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
                  >
                    <Link
                      href={`/user/videos/${video.id}`}
                      className="group block rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden hover:border-violet-500/30 hover:bg-white/[0.06] transition-all duration-300"
                    >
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
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-white truncate group-hover:text-violet-300 transition-colors">
                          {video.title}
                        </h3>
                        <p className="text-white/50 text-sm mt-1 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 flex-shrink-0" />
                          {video.uploader} · {video.time}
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
    </div>
  );
}
