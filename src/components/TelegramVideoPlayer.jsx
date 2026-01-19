import React from "react";

const TelegramVideoPlayer = ({ url }) => {
  return (
    <div className="w-full">
      <video
        src={url}
        controls
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        className="w-full h-72 rounded-xl bg-black"
      />
    </div>
  );
};

export default TelegramVideoPlayer;
