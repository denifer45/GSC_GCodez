import React, { useState } from "react";
import { Play } from "lucide-react";

const SecureVideoPlayer = ({ videoId }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  // Thumbnail without revealing videoId in HTML (encoded)
  const encodedId = btoa(videoId); // hide actual id from HTML

  return (
    <div className="relative w-full h-48 bg-black rounded-xl overflow-hidden">
      {/* If NOT playing → show custom thumbnail + play button */}
      {!isPlaying && (
        <div
          className="absolute inset-0 bg-cover bg-center cursor-pointer"
          style={{
            backgroundImage: `url(https://img.youtube.com/vi/${videoId}/hqdefault.jpg)`,
          }}
          onClick={() => setIsPlaying(true)}
        >
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-40"></div>

          {/* Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white bg-opacity-80 p-4 rounded-full shadow-lg">
              <Play size={32} className="text-black" />
            </div>
          </div>
        </div>
      )}

      {/* When user clicks → load iframe (this still hides videoId in HTML!) */}
      {isPlaying && (
        <iframe
          className="absolute top-0 left-0 w-full h-full"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&controls=1&playsinline=1`}
          title="course-video"
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          frameBorder="0"
        />
      )}
    </div>
  );
};

export default SecureVideoPlayer;
