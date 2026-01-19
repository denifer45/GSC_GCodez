// src/components/resources/Resources.jsx
import React, { useState } from "react";
import { Play, ExternalLink, Clock, Calendar } from "lucide-react";
import { useGetAllResources } from "../../hooks/mutations/useResource";
// import LoadingSpinner from "../common/LoadingSpinner";
// import ErrorMessage from "../common/ErrorMessage";

const Resources = () => {
  const { data = {}, isLoading, isError, error } = useGetAllResources();
  const [hoveredVideo, setHoveredVideo] = useState(null);

  const resources = data?.data || [];

  // Extract YouTube video ID for thumbnail
  const extractVideoId = (url) => {
    try {
      if (!url) return null;

      // Handle different YouTube URL formats
      if (url.includes("youtu.be/")) {
        return url.split("youtu.be/")[1]?.split(/[?&]/)[0];
      }
      if (url.includes("youtube.com/watch?v=")) {
        return url.split("watch?v=")[1]?.split(/[&?]/)[0];
      }
      if (url.includes("youtube.com/embed/")) {
        return url.split("embed/")[1]?.split(/[?&]/)[0];
      }
      if (url.includes("youtube.com/v/")) {
        return url.split("v/")[1]?.split(/[?&]/)[0];
      }

      return null;
    } catch {
      return null;
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Get video duration from description or calculate
  const getVideoDuration = (resource) => {
    // Try to extract duration from description
    if (resource.description) {
      const durationMatch = resource.description.match(/(\d+):(\d+)/);
      if (durationMatch) {
        return `${durationMatch[1]}:${durationMatch[2]}`;
      }
    }
    return "10:30"; // Default duration
  };

  // Handle video click - open in new tab
  const handleVideoClick = (url) => {
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  // Loading state
  // if (isLoading) {
  //   return (
  //     <div className="h-screen flex items-center justify-center">
  //       <LoadingSpinner text="Loading resources..." />
  //     </div>
  //   );
  // }

  // Error state
  // if (isError) {
  //   return (
  //     <div className="h-screen flex items-center justify-center">
  //       <ErrorMessage
  //         message="Failed to load resources"
  //         error={error}
  //         retry={() => window.location.reload()}
  //       />
  //     </div>
  //   );
  // }

  // Empty state
  if (resources.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center">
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
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Video Resources
            </h1>
            <p className="text-gray-600">
              Watch tutorials, lectures, and learning materials
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{resources.length} videos</span>
          </div>
        </div>

      </div>

      {/* Video Grid */}
      <div className="max-w-7xl mx-auto">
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
                {/* Video Thumbnail with Play Overlay */}
                <div className="relative h-48 md:h-56 overflow-hidden">
                  <img
                    src={thumbnail}
                    alt={resource.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      e.target.src =
                        "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=450&fit=crop";
                    }}
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Play Button Overlay */}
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

                  {/* Duration Badge */}
                  {/* <div className="absolute bottom-3 right-3">
                    <div className="bg-black/80 text-white px-2 py-1 rounded text-xs font-medium flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {getVideoDuration(resource)}
                    </div>
                  </div> */}
                </div>

                {/* Video Info */}
                <div className="p-5">
                  {/* Title */}
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-pink-600 transition-colors">
                    {resource.name}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {resource.description ||
                      "Watch this informative video to enhance your learning experience."}
                  </p>

                  {/* Meta Info */}
                  {/* <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>{formatDate(resource.createdAt)}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-medium">
                        Video
                      </span>
                      <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div> */}
                </div>

                {/* Hover Effect Indicator */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-purple-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
      
      </div>
    </div>
  );
};

export default Resources;
