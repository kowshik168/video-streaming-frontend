"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  PlayCircle,
  Tag,
  User,
} from "lucide-react";
import { useState } from "react";

export default function VideosPage() {
  const [showTopics, setShowTopics] = useState(false);
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [openVideo, setOpenVideo] = useState<string | null>(null);

  // ✅ Same mock data
  const topics = [
    {
      name: "React Basics",
      videos: [
        {
          title: "Intro to React Components",
          uploader: "John Doe",
          time: "2 days ago",
          thumbnail: "https://img.youtube.com/vi/dGcsHMXbSOA/mqdefault.jpg",
        },
        {
          title: "Understanding State and Props",
          uploader: "Ayesha Khan",
          time: "1 week ago",
          thumbnail: "https://img.youtube.com/vi/35lXWvCuM8o/mqdefault.jpg",
        },
      ],
    },
    {
      name: "Node.js Essentials",
      videos: [
        {
          title: "Building REST APIs",
          uploader: "Admin",
          time: "3 days ago",
          thumbnail: "https://img.youtube.com/vi/pKd0Rpw7O48/mqdefault.jpg",
        },
      ],
    },
  ];

  const handlePlay = (title: string) => {
    alert(`Go to video watch page → ${title}`);
    // router.push(`/watch/${videoId}`)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-gray-100 p-8">

      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-3xl font-bold mb-8"
      >
        🎬 Explore Videos
      </motion.h1>

      {/* ✅ USER DOES NOT SEE UPLOAD BUTTON */}

      <motion.div
        whileHover={{ scale: 1.02 }}
        onClick={() => setShowTopics(!showTopics)}
        className="bg-[#0f0f1a] border border-gray-800 rounded-2xl p-5 cursor-pointer flex items-center justify-between hover:bg-[#1a1a2e] transition-all duration-200 shadow-lg"
      >
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Tag className="w-5 h-5 text-pink-400" /> All Topics
        </h2>
        {showTopics ? (
          <ChevronUp className="w-6 h-6 text-gray-400" />
        ) : (
          <ChevronDown className="w-6 h-6 text-gray-400" />
        )}
      </motion.div>

      <AnimatePresence>
        {showTopics && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-6 space-y-4"
          >
            {topics.map((topic) => (
              <motion.div
                key={topic.name}
                className="bg-[#0f0f1a] border border-gray-800 rounded-2xl p-5 hover:bg-[#1a1a2e] transition-all duration-200 shadow-md"
              >
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() =>
                    setOpenTopic(openTopic === topic.name ? null : topic.name)
                  }
                >
                  <h3 className="text-lg font-medium flex items-center gap-2">
                    <Tag className="w-4 h-4 text-purple-400" /> {topic.name}
                  </h3>

                  {openTopic === topic.name ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>

                {/* ✅ Video List */}
                <AnimatePresence>
                  {openTopic === topic.name && (
                    <motion.ul
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4 }}
                      className="mt-4 pl-4 border-l border-gray-700 space-y-3"
                    >
                      {topic.videos.map((video) => (
                        <motion.li key={video.title}>
                          <div
                            className="flex items-center justify-between text-gray-300 hover:text-white cursor-pointer py-1"
                            onClick={() =>
                              setOpenVideo(openVideo === video.title ? null : video.title)
                            }
                          >
                            <div className="flex items-center gap-3">
                              <PlayCircle className="w-4 h-4 text-blue-400" />
                              {video.title}
                            </div>

                            {/* ✅ NO edit/delete buttons here */}
                            {openVideo === video.title ? (
                              <ChevronUp className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            )}
                          </div>

                          {openVideo === video.title && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.4 }}
                              className="bg-[#1a1a2e] rounded-xl p-4 mt-2 border border-gray-800 flex gap-4"
                            >
                              <img
                                src={video.thumbnail}
                                className="w-40 h-24 rounded-lg object-cover border border-gray-700"
                              />

                              <div className="flex flex-col justify-between">
                                <h4 className="text-gray-200 font-medium">{video.title}</h4>
                                <p className="text-sm text-gray-400 flex items-center gap-2">
                                  <User className="w-4 h-4 text-gray-500" />
                                  {video.uploader} • {video.time}
                                </p>

                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  onClick={() => handlePlay(video.title)}
                                  className="mt-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-1.5 rounded-lg shadow-md text-sm font-semibold"
                                >
                                  ▶ Play Video
                                </motion.button>
                              </div>
                            </motion.div>
                          )}
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
