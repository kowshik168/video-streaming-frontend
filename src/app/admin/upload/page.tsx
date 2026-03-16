"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchTopics, createTopic, uploadVideo, type Topic } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileVideo, ArrowLeft, X, Tag, Info, CheckCircle2, Film, ChevronDown, PlusCircle, Loader2 } from "lucide-react";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadVideoPage() {
  const WHISPER_LIMIT_MB = 25;
  const ESTIMATED_AUDIO_KBPS = 64;
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [topic, setTopic] = useState("");
  const [newTopicName, setNewTopicName] = useState("");
  const [newTopicDescription, setNewTopicDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [isCreatingTopic, setIsCreatingTopic] = useState(false);
  const [showTopicPopup, setShowTopicPopup] = useState(false);
  const [showAddTopicForm, setShowAddTopicForm] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [mediaDurationSec, setMediaDurationSec] = useState<number | null>(null);
  const [isReadingMetadata, setIsReadingMetadata] = useState(false);

  const selectedTopicObj = topics.find((t) => t.id === topic);
  const fileSizeMb = file ? file.size / (1024 * 1024) : 0;
  const exceedsWhisperLimit = fileSizeMb > WHISPER_LIMIT_MB;
  const estimatedAudioMb =
    mediaDurationSec == null
      ? null
      : (mediaDurationSec * ESTIMATED_AUDIO_KBPS * 1000) / 8 / (1024 * 1024);

  useEffect(() => {
    fetchTopics()
      .then((data) => {
        setTopics(data);
        setTopicsError(null);
      })
      .catch((err) => {
        setTopicsError(err instanceof Error ? err.message : "Failed to load topics");
        setTopics([]);
      })
      .finally(() => setTopicsLoading(false));
  }, []);

  useEffect(() => {
    if (!file) {
      setMediaDurationSec(null);
      setIsReadingMetadata(false);
      return;
    }

    setIsReadingMetadata(true);
    const previewUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.src = previewUrl;
    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : null;
      setMediaDurationSec(duration);
      setIsReadingMetadata(false);
      URL.revokeObjectURL(previewUrl);
    };
    video.onerror = () => {
      setMediaDurationSec(null);
      setIsReadingMetadata(false);
      URL.revokeObjectURL(previewUrl);
    };

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [file]);

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("video/")) setFile(f);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f && f.type.startsWith("video/")) setFile(f);
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    setIsCreatingTopic(true);
    try {
      const created = await createTopic({
        name: newTopicName.trim(),
        description: newTopicDescription.trim() || undefined,
      });
      setTopics((prev) => [...prev, created]);
      setTopic(created.id);
      setNewTopicName("");
      setNewTopicDescription("");
      setShowAddTopicForm(false);
      setShowTopicPopup(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create topic");
    } finally {
      setIsCreatingTopic(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) {
      alert("Please select or create a topic");
      return;
    }
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }
    if (!file) {
      alert("Please select a video file");
      return;
    }
    setIsSubmitting(true);
    setUploadError(null);
    setUploadSuccess(false);
    try {
      await uploadVideo({
        file,
        topic_id: topic,
        title: title.trim(),
        description: description.trim() || undefined,
      });
      setFile(null);
      setTitle("");
      setDescription("");
      setTopic("");
      setUploadSuccess(true);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full pb-8">
      <Link
        href="/admin/videos"
        className="inline-flex items-center gap-2 text-white/60 hover:text-white text-sm font-medium transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" /> Back to topics
      </Link>

      <AnimatePresence>
        {uploadSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 px-4 py-3 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span className="font-medium">Video uploaded successfully! AI processing started.</span>
            </div>
            <button
              type="button"
              onClick={() => setUploadSuccess(false)}
              className="p-1.5 rounded-lg text-emerald-300/80 hover:text-emerald-200 hover:bg-emerald-500/20 transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
        {uploadError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 px-4 py-3 flex items-center justify-between gap-4"
          >
            <span className="font-medium">{uploadError}</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="p-1.5 rounded-lg text-red-300/80 hover:text-red-200 hover:bg-red-500/20 transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-white">Upload video</h1>
        <p className="text-white/50 text-sm mt-1">
          Add a new video to your library. Choose a topic or create one.
        </p>
      </motion.div>

      <motion.form
        id="upload-form"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-8 xl:gap-10"
      >
        {/* Form column */}
        <div className="flex flex-col gap-8 min-w-0">
        {/* File upload */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6">
          <label className="block text-sm font-medium text-white/70 mb-3">
            Video file
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            className={`relative rounded-xl border-2 border-dashed p-8 flex flex-col items-center justify-center min-h-[140px] transition-all duration-200 ${
              isDragging
                ? "border-violet-500/60 bg-violet-500/10"
                : "border-white/15 hover:border-violet-500/40 hover:bg-white/[0.02]"
            }`}
          >
            <AnimatePresence mode="wait">
              {file ? (
                <motion.div
                  key="file"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center gap-3 w-full"
                >
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 w-full max-w-sm">
                    <FileVideo className="w-10 h-10 text-violet-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-white font-medium truncate">{file.name}</p>
                      <p className="text-white/50 text-xs mt-0.5">
                        {formatFileSize(file.size)}
                      </p>
                      <p className="text-white/50 text-xs mt-1">
                        Duration:{" "}
                        {isReadingMetadata
                          ? "Reading..."
                          : mediaDurationSec == null
                            ? "Unavailable"
                            : `${Math.floor(mediaDurationSec / 60)}m ${Math.round(mediaDurationSec % 60)}s`}
                      </p>
                      <p className="text-white/50 text-xs mt-1">
                        Estimated audio size ({ESTIMATED_AUDIO_KBPS} kbps):{" "}
                        {estimatedAudioMb == null ? "Unavailable" : `${estimatedAudioMb.toFixed(2)} MB`}
                      </p>
                      <p
                        className={`text-xs mt-1 ${
                          exceedsWhisperLimit ? "text-red-300" : "text-emerald-300"
                        }`}
                      >
                        Whisper request size check: {fileSizeMb.toFixed(2)} MB / {WHISPER_LIMIT_MB} MB{" "}
                        {exceedsWhisperLimit ? "(exceeds limit)" : "(within limit)"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-white/5 transition-colors"
                      aria-label="Remove file"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <label className="text-violet-400 text-sm font-medium cursor-pointer hover:underline">
                    Choose different file
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </label>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3 text-center"
                >
                  <Upload className="w-12 h-12 text-violet-400/80" />
                  <div>
                    <p className="text-white/80 text-sm font-medium">
                      Drag & drop your video here
                    </p>
                    <p className="text-white/40 text-sm mt-1">or</p>
                  </div>
                  <label className="px-4 py-2.5 rounded-xl bg-violet-600/20 border border-violet-500/30 text-violet-300 font-medium text-sm cursor-pointer hover:bg-violet-600/30 transition-colors">
                    Browse files
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Details */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6 space-y-5">
          <h2 className="text-sm font-medium text-white/70">Video details</h2>

          <div>
            <label htmlFor="title" className="block text-sm text-white/60 mb-2">
              Title
            </label>
            <input
              id="title"
              type="text"
              placeholder="e.g. Intro to React Hooks"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/30 transition-all"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm text-white/60 mb-2">
              Description <span className="text-white/40">(optional)</span>
            </label>
            <textarea
              id="description"
              placeholder="Brief description of the video content..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/30 transition-all resize-none"
            />
          </div>

          <div className="relative">
            <label className="block text-sm text-white/60 mb-2">
              <Tag className="w-4 h-4 inline-block mr-1.5 -translate-y-0.5" />
              Topic
            </label>
            <button
              type="button"
              onClick={() => setShowTopicPopup(true)}
              disabled={topicsLoading}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-left flex items-center justify-between gap-2 hover:bg-white/[0.08] hover:border-violet-500/30 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/30 transition-all disabled:opacity-50"
            >
              <span className={selectedTopicObj ? "text-white" : "text-white/40"}>
                {selectedTopicObj ? selectedTopicObj.name : topicsLoading ? "Loading topics..." : topicsError ? "Error loading topics" : "Select topic"}
              </span>
              <ChevronDown className="w-5 h-5 text-white/40 flex-shrink-0" />
            </button>
          </div>
        </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={!file || isSubmitting || !topic}
            whileHover={{ scale: !file || isSubmitting ? 1 : 1.01 }}
            whileTap={{ scale: !file || isSubmitting ? 1 : 0.99 }}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 shadow-lg shadow-violet-600/25 transition-all"
          >
            <Upload className="w-5 h-5" />
            {isSubmitting ? "Uploading..." : "Upload video"}
          </motion.button>
        </div>

        {/* Helper sidebar */}
        <aside className="hidden xl:block space-y-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6 sticky top-6">
            <h3 className="flex items-center gap-2 text-white font-semibold mb-4">
              <Info className="w-5 h-5 text-violet-400" />
              Upload guidelines
            </h3>
            <ul className="space-y-3 text-sm text-white/60">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500/80 flex-shrink-0 mt-0.5" />
                <span>Supported formats: MP4, WebM, MOV, AVI</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500/80 flex-shrink-0 mt-0.5" />
                <span>Use clear, descriptive titles for better discoverability</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500/80 flex-shrink-0 mt-0.5" />
                <span>Add videos to topics so users can browse by category</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500/80 flex-shrink-0 mt-0.5" />
                <span>Create new topics when existing ones don&apos;t fit</span>
              </li>
            </ul>
            <div className="mt-6 pt-4 border-t border-white/10">
              <p className="text-xs text-white/40 flex items-center gap-2">
                <Film className="w-4 h-4" />
                Large files may take a few minutes to upload
              </p>
            </div>
          </div>
        </aside>
      </motion.form>

      {/* Topic picker popup - outside form to avoid nested form submit */}
      <AnimatePresence>
        {showTopicPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => !showAddTopicForm && setShowTopicPopup(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl border border-white/10 bg-[#0a0a0f] w-full max-w-md shadow-2xl overflow-hidden"
            >
              {showAddTopicForm ? (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Add topic</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddTopicForm(false);
                        setNewTopicName("");
                        setNewTopicDescription("");
                      }}
                      className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleCreateTopic} className="space-y-4">
                    <div>
                      <label className="block text-sm text-white/60 mb-2">Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Python Basics"
                        value={newTopicName}
                        onChange={(e) => setNewTopicName(e.target.value)}
                        required
                        disabled={isCreatingTopic}
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-white/60 mb-2">Description <span className="text-white/40">(optional)</span></label>
                      <textarea
                        placeholder="Brief description..."
                        value={newTopicDescription}
                        onChange={(e) => setNewTopicDescription(e.target.value)}
                        rows={2}
                        disabled={isCreatingTopic}
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none"
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddTopicForm(false)}
                        disabled={isCreatingTopic}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium transition-colors disabled:opacity-50"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={isCreatingTopic || !newTopicName.trim()}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isCreatingTopic ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlusCircle className="w-5 h-5" />}
                        {isCreatingTopic ? "Creating..." : "Create topic"}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-white/10 flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white">Select topic</h3>
                      <p className="text-white/50 text-sm mt-0.5">Choose a topic for your video</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTopicPopup(false)}
                      className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-4 max-h-64 overflow-y-auto">
                    {topicsLoading ? (
                      <div className="py-8 flex flex-col items-center gap-3 text-white/50">
                        <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
                        Loading topics...
                      </div>
                    ) : topicsError ? (
                      <div className="py-6 text-center text-red-400 text-sm">{topicsError}</div>
                    ) : topics.length === 0 ? (
                      <div className="py-8 text-center">
                        <Tag className="w-12 h-12 text-white/20 mx-auto mb-3" />
                        <p className="text-white/50 mb-4">No topics yet</p>
                        <button
                          type="button"
                          onClick={() => setShowAddTopicForm(true)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors"
                        >
                          <PlusCircle className="w-5 h-5" /> Add topic
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {topics.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setTopic(t.id);
                              setShowTopicPopup(false);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                              topic === t.id
                                ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
                                : "hover:bg-white/5 text-white"
                            }`}
                          >
                            <Tag className="w-4 h-4 text-violet-400 flex-shrink-0" />
                            <span className="font-medium">{t.name}</span>
                            {topic === t.id && <CheckCircle2 className="w-5 h-5 text-emerald-400 ml-auto" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="p-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setShowAddTopicForm(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-violet-500/40 text-violet-400 hover:bg-violet-500/10 font-medium transition-colors"
                    >
                      <PlusCircle className="w-5 h-5" /> Add topic
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
