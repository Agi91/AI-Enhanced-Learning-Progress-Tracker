import React from 'react';

const VideoPlayer = ({ url }) => {
  // Extract Video ID to embed
  const getVideoId = (link) => {
    try {
      if (link.includes("youtu.be")) {
        return link.split("/").pop().split("?")[0];
      }
      const urlParams = new URLSearchParams(new URL(link).search);
      return urlParams.get("v");
    } catch {
      return null;
    }
  };

  const videoId = getVideoId(url);

  if (!videoId) {
    return <div className="p-4 bg-slate-100 text-slate-500 rounded-lg text-center">Invalid Video URL</div>;
  }

  return (
    <div className="aspect-w-16 aspect-video rounded-xl overflow-hidden shadow-lg border border-slate-200 bg-black">
      <iframe 
        width="100%" 
        height="100%" 
        src={`https://www.youtube.com/embed/${videoId}`} 
        title="YouTube video player" 
        frameBorder="0" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowFullScreen
      ></iframe>
    </div>
  );
};

export default VideoPlayer;
