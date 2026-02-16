"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  SendHorizonal,
  ThumbsUp,
  ThumbsDown,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  fetchVideo,
  fetchTopics,
  getVideoStreamUrl,
  fetchComments,
  addComment as addCommentApi,
  setVideoReaction,
  removeVideoReaction,
  type VideoFromApi,
  type Topic,
  type CommentFromApi,
} from "@/lib/api";

function formatCommentTime(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    return d.toLocaleDateString();
  } catch {
    return "";
  }
}

export default function AdminVideoPlayerPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const [id, setId] = useState<string | null>(null);
  const [video, setVideo] = useState<VideoFromApi | null>(null);
  const [topicName, setTopicName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<CommentFromApi[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [reactionLoading, setReactionLoading] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [dislikeCount, setDislikeCount] = useState(0);
  const [userReaction, setUserReaction] = useState<"like" | "dislike" | null>(null);

  useEffect(() => {
    let cancelled = false;
    const p = params as Promise<{ id: string }> | { id: string };
    if (typeof (p as Promise<unknown>)?.then === "function") {
      (p as Promise<{ id: string }>).then((resolved) => {
        if (!cancelled) setId(resolved.id);
      });
    } else {
      setId((p as { id: string }).id);
    }
    return () => { cancelled = true; };
  }, [params]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([fetchVideo(id), fetchTopics()])
      .then(([v, topics]) => {
        if (cancelled) return;
        setVideo(v);
        const t = (topics as Topic[]).find((x) => x.id === v.topic_id);
        setTopicName(t?.name ?? v.topic_id);
        setLikeCount(v.like_count ?? 0);
        setDislikeCount(v.dislike_count ?? 0);
        setUserReaction(v.user_reaction ?? null);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load video");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setCommentsLoading(true);
    fetchComments(id)
      .then((list) => {
        if (!cancelled) setComments(list);
      })
      .catch(() => {
        if (!cancelled) setComments([]);
      })
      .finally(() => {
        if (!cancelled) setCommentsLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  const handleAddComment = async () => {
    if (!comment.trim() || !id) return;
    setCommentSubmitting(true);
    try {
      const newComment = await addCommentApi(id, comment.trim());
      setComments((prev) => [newComment, ...prev]);
      setComment("");
    } catch {
      // Error could be shown in UI
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleLike = async () => {
    if (!id || reactionLoading) return;
    setReactionLoading(true);
    try {
      if (userReaction === "like") {
        const res = await removeVideoReaction(id);
        setLikeCount(res.like_count);
        setDislikeCount(res.dislike_count);
        setUserReaction(null);
      } else {
        const res = await setVideoReaction(id, "like");
        setLikeCount(res.like_count);
        setDislikeCount(res.dislike_count);
        setUserReaction(res.user_reaction);
      }
    } finally {
      setReactionLoading(false);
    }
  };

  const handleDislike = async () => {
    if (!id || reactionLoading) return;
    setReactionLoading(true);
    try {
      if (userReaction === "dislike") {
        const res = await removeVideoReaction(id);
        setLikeCount(res.like_count);
        setDislikeCount(res.dislike_count);
        setUserReaction(null);
      } else {
        const res = await setVideoReaction(id, "dislike");
        setLikeCount(res.like_count);
        setDislikeCount(res.dislike_count);
        setUserReaction(res.user_reaction);
      }
    } finally {
      setReactionLoading(false);
    }
  };

  if (!id || loading) {
    return (
      <div className="flex flex-col gap-6">
        <Link
          href="/admin/videos"
          className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm font-medium transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" /> Back to library
        </Link>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-16 flex flex-col items-center justify-center gap-3 text-white/50">
          <Loader2 className="w-10 h-10 animate-spin text-violet-400" />
          Loading video...
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="flex flex-col gap-6">
        <Link
          href="/admin/videos"
          className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm font-medium transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" /> Back to library
        </Link>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-16 text-center text-red-400">
          {error ?? "Video not found"}
        </div>
      </div>
    );
  }

  // Playback uses MinIO: backend returns presigned URL in video.url (object name is in video.video_path)
  const streamUrl = video.url ?? getVideoStreamUrl(video.video_path);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/admin/videos"
        className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm font-medium transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" /> Back to library
      </Link>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm overflow-hidden">
        {streamUrl ? (
          <video
            src={streamUrl}
            controls
            className="w-full aspect-video bg-black"
          />
        ) : (
          <div className="w-full aspect-video bg-black/50 flex items-center justify-center text-white/60 text-sm">
            Stream URL unavailable (MinIO storage)
          </div>
        )}
        <div className="p-5">
          <h1 className="text-xl font-bold text-white">{video.title}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="text-xs font-medium px-3 py-1 rounded-full bg-violet-600/30 text-violet-300 border border-violet-500/30">
              {topicName}
            </span>
            <div className="flex items-center gap-3 text-sm text-white/60">
              <button
                type="button"
                onClick={handleLike}
                disabled={reactionLoading}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-colors disabled:opacity-50 ${
                  userReaction === "like" ? "text-violet-400 bg-violet-500/20" : "hover:text-violet-400"
                }`}
              >
                <ThumbsUp size={16} /> {likeCount}
              </button>
              <button
                type="button"
                onClick={handleDislike}
                disabled={reactionLoading}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-colors disabled:opacity-50 ${
                  userReaction === "dislike" ? "text-red-400 bg-red-500/20" : "hover:text-white/80"
                }`}
              >
                <ThumbsDown size={16} /> {dislikeCount}
              </button>
            </div>
          </div>
          {video.description && (
            <p className="mt-4 text-white/60 text-sm leading-relaxed">
              {video.description}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-5">
        <h2 className="text-lg font-semibold text-white mb-4">Comments</h2>

        <div className="space-y-4 mb-4 max-h-80 overflow-y-auto pr-2">
          {commentsLoading ? (
            <div className="flex items-center justify-center py-8 text-white/50">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : comments.length === 0 ? (
            <p className="text-white/50 text-sm py-4">No comments yet.</p>
          ) : (
            comments.map((c) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-full bg-violet-600/30 border border-violet-500/30 flex items-center justify-center text-violet-300 font-semibold text-sm flex-shrink-0">
                  {(c.user_name || "U").charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-semibold text-white text-sm">
                      {c.user_name || "User"}
                    </span>
                    <span className="text-xs text-white/40">{formatCommentTime(c.created_at)}</span>
                  </div>
                  <p className="mt-1 text-white/80 text-sm">{c.content}</p>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div className="flex gap-3 pt-3 border-t border-white/10">
          <div className="w-9 h-9 rounded-full bg-violet-600/30 border border-violet-500/30 flex items-center justify-center text-violet-300 font-semibold text-sm flex-shrink-0">
            A
          </div>
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !commentSubmitting && handleAddComment()}
              className="flex-1 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-white text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
            <button
              type="button"
              onClick={handleAddComment}
              disabled={commentSubmitting || !comment.trim()}
              className="rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 flex items-center justify-center text-white transition-colors disabled:opacity-50"
            >
              {commentSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendHorizonal size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
