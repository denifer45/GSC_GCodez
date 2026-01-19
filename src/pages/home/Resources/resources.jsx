// src/components/resources/Resources.jsx
import React, { useState } from "react";
import { Play, ExternalLink, Clock, Calendar } from "lucide-react";
import { useGetAllResources } from "../../../hooks/mutations/useResource";

const Resources = () => {
  const { data = {}, isLoading, isError, error } = useGetAllResources();
  const [hoveredVideo, setHoveredVideo] = useState(null);

  const resources = data?.data || [];

  // ================= EXTRACT YOUTUBE ID =================
  const extractVideoId = (url) => {
    try {
      if (!url) return null;
      if (url.includes("youtu.be/"))
        return url.split("youtu.be/")[1]?.split(/[?&]/)[0];
      if (url.includes("youtube.com/watch?v="))
        return url.split("watch?v=")[1]?.split(/[&?]/)[0];
      if (url.includes("youtube.com/embed/"))
        return url.split("embed/")[1]?.split(/[?&]/)[0];
      if (url.includes("youtube.com/v/"))
        return url.split("v/")[1]?.split(/[?&]/)[0];
      return null;
    } catch {
      return null;
    }
  };

  // ================= FORMAT DATE =================
  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // ================= VIDEO DURATION =================
  const getVideoDuration = (resource) => {
    if (resource.description) {
      const durationMatch = resource.description.match(/(\d+):(\d+)/);
      if (durationMatch) {
        return `${durationMatch[1]}:${durationMatch[2]}`;
      }
    }
    return "10:30";
  };

  // ================= VIDEO CLICK =================
  const handleVideoClick = (url) => {
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white p-4 md:p-8">
      {/* ================= HEADER (ALWAYS VISIBLE) ================= */}
      <div className="max-w-7xl mx-auto mb-8 mt-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Video Resources
            </h1>
            <p className="text-gray-600">
              Watch tutorials, lectures, and learning materials
            </p>
          </div>

          {!isLoading && !isError && (
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>{resources.length} videos</span>
            </div>
          )}
        </div>

        {/* <div className="flex items-center space-x-4 mb-4">
          <span className="text-sm text-gray-500 flex items-center">
            <Calendar className="w-4 h-4 mr-1" />
            Last updated: {formatDate(resources[0]?.createdAt)}
          </span>
        </div> */}
      </div>

      {/* ================= CONTENT ================= */}
      <div className="max-w-7xl mx-auto">

        {/* ================= LOADING ================= */}
        {isLoading && (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-t-[#E50077] border-r-transparent border-b-[#9912F9] border-l-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Loading resources...
              </h3>
              <p className="text-gray-500">Fetching video content</p>
            </div>
          </div>
        )}

        {/* ================= ERROR ================= */}
        {!isLoading && isError && (
          <div className="flex items-center justify-center py-24">
            <div className="text-center bg-[#fff5f8] border border-pink-200 rounded-3xl px-10 py-14 max-w-lg shadow-lg">
              <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-12 h-12 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Failed to load resources
              </h3>
              <p className="text-gray-600 mb-6">
                {error?.message || "Network error occurred"}
              </p>

              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-gradient-to-r from-[#E50077] to-[#9912F9] text-white rounded-xl font-semibold hover:opacity-90 transition-all"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* ================= EMPTY ================= */}
        {!isLoading && !isError && resources.length === 0 && (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Play className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No resources available
              </h3>
              <p className="text-gray-500">
                Check back later for new video resources
              </p>
            </div>
          </div>
        )}

        {/* ================= GRID ================= */}
        {!isLoading && !isError && resources.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {resources.map((resource) => {
              const videoId = extractVideoId(resource.url);
              const thumbnail = videoId
                ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
                : "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=450&fit=crop";
              const isHovered = hoveredVideo === resource._id;

              return (
                <div
                  key={resource._id}
                  className="group relative bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
                  onClick={() => handleVideoClick(resource.url)}
                  onMouseEnter={() => setHoveredVideo(resource._id)}
                  onMouseLeave={() => setHoveredVideo(null)}
                >
                  {/* THUMBNAIL */}
                  <div className="relative h-48 md:h-56 overflow-hidden">
                    <img
                      src={thumbnail}
                      alt={resource.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div
                        className={`transform transition-all duration-300 ${
                          isHovered ? "scale-110" : "scale-100"
                        }`}
                      >
                        <div className="bg-white/20 backdrop-blur-sm rounded-full p-4 border-2 border-white/40">
                          <Play className="w-8 h-8 text-white fill-white" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* INFO */}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-pink-600 transition-colors">
                      {resource.name}
                    </h3>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {resource.description ||
                        "Watch this informative video to enhance your learning experience."}
                    </p>

                    <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-medium">
                          Video
                        </span>
                        <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-purple-600 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;
