import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { PropagateLoader } from 'react-spinners';

const VideoSection = ({ goBackToMenu }) => {
  const { isDark } = useTheme();
  const { chapterId } = useParams();
  const [chapterData, setChapterData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!chapterId) {
      setLoading(false);
      return;
    }

    const apiUrl =
      import.meta.env.VITE_API_BASE_URL || 'https://guiderbooksai.onrender.com';

    fetch(`${apiUrl}/api/chapter/${chapterId}`)
      .then(res => res.json())
      .then(data => {
        setChapterData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching chapter:', err);
        setError('Failed to load video data');
        setLoading(false);
      });
  }, [chapterId]);

  // Convert YouTube URL to embed format
  const convertToEmbedUrl = (url) => {
    if (!url) return null;

    // If already in embed format, return as is
    if (url.includes('youtube.com/embed/')) {
      return url;
    }

    // Extract video ID from various YouTube URL formats
    let videoId = null;

    // Handle youtu.be format: https://youtu.be/VIDEO_ID
    if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    }
    // Handle youtube.com/watch?v=VIDEO_ID
    else if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    }
    // Handle youtube.com/embed/VIDEO_ID
    else if (url.includes('youtube.com/embed/')) {
      videoId = url.split('embed/')[1]?.split('?')[0];
    }
    // If it's just a video ID
    else if (url.length === 11) {
      videoId = url;
    } 

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }

    return null;
  };

  const embedUrl = chapterData?.video ? convertToEmbedUrl(chapterData.video) : null;

  if (loading) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <PropagateLoader size={16} color="#0aff23" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'} theme-text font-nunito`}>
        <div className="container mx-auto px-4 py-6">
          <button
            onClick={goBackToMenu}
            className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-300 transform hover:scale-105 mb-6 ${
              isDark 
                ? 'bg-gray-800 bg-opacity-50 hover:bg-gray-700 hover:bg-opacity-50 text-gray-300 hover:text-white'
                : 'bg-white hover:bg-gray-100 text-gray-700 hover:text-gray-900 shadow-md'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Menu</span>
          </button>
          <div className="text-center">
            <p className={`text-lg ${isDark ? 'text-red-400' : 'text-red-600'}`}>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 ${isDark ? 'bg-gray-900' : 'bg-gray-900'} theme-text font-nunito overflow-hidden`}>
      {/* Back button - positioned absolutely */}
      <button
        onClick={goBackToMenu}
        className={`absolute top-4 left-4 z-50 flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 transform hover:scale-105 backdrop-blur-md ${
          isDark 
            ? 'bg-gray-800/80 hover:bg-gray-700/80 text-gray-300 hover:text-white border border-gray-700/50'
            : 'bg-white/80 hover:bg-white/90 text-gray-700 hover:text-gray-900 border border-gray-300/50 shadow-lg'
        }`}
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="hidden sm:inline">Back to Menu</span>
      </button>

      {/* Title - positioned absolutely */}
      {chapterData?.title && (
        <div className="absolute top-4 right-4 z-50 px-4 py-2 rounded-xl backdrop-blur-md max-w-xs sm:max-w-md text-right">
          <h1 className={`text-lg sm:text-xl font-bold ${isDark ? 'text-white' : 'text-white'}`}>
            {chapterData.title}
          </h1>
        </div>
      )}

      {/* Full screen video container */}
      {embedUrl ? (
        <div className="absolute inset-0 w-full h-full">
          <iframe
            className="w-full h-full"
            src={embedUrl}
            title={chapterData?.title || 'Chapter Video'}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        </div>
      ) : (
        <div className={`flex items-center justify-center h-full ${isDark ? 'bg-gray-800' : 'bg-gray-800'}`}>
          <div className="text-center px-4">
            <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-300'}`}>
              No video available for this chapter.
            </p>
       
          </div>
        </div>
      
      )}
     
    </div>
  );
};

export default VideoSection;
