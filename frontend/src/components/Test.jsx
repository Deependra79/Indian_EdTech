import React, { useState, useEffect } from 'react';
import { FileText, ArrowLeft, Eye, EyeOff, RefreshCcw } from 'lucide-react';
import api from '../api/client';
import { useTheme } from '../contexts/ThemeContext';

export default function Test({ goBackToMenu, questions, chapterId, chapterContent, setQuestions }) {
  const [visibleAnswerId, setVisibleAnswerId] = useState(null);
  const [loading, setLoading] = useState(false);
  // Removed assessment state as it's no longe needed
  const { isDark } = useTheme();

  // Removed the hardcoded backendData object

 

  const toggleAnswer = (id) => {
    setVisibleAnswerId((prevId) => (prevId === id ? null : id));
  };

  const generateQuestions = async () => {
    if (!chapterId || !chapterContent) return;

    try {
      setLoading(true);

      const response = await api.post(`/api/questions/generate/${chapterId}`, {
        chapterContent,
      });

      const limited = response.data.slice(0, 40);
      setQuestions(limited);
    } catch (error) {
      console.error('Error generating questions:', error);
      alert("Failed to generate questions. Check console for error.");
    } finally {
      setLoading(false);
    }
  };

  // The chapter title is no longer available from hardcoded data, 
  // so we'll use a placeholder or assume it comes from a prop if available.
  const chapterTitle = 'Test Your Knowledge'; 

  // Reusable component for rendering a single question item
  const QuestionItem = ({ index, questionText, answerText, id }) => {
    const isVisible = visibleAnswerId === id;

    return (
      <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border transition-colors duration-300`}>
        <div className="flex items-start space-x-3 sm:space-x-4">
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs sm:text-sm">{index + 1}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`text-base sm:text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'} mb-3 sm:mb-4 leading-relaxed`}>{questionText}</h3>

            {/* Answer Section */}
            <div className="space-y-3">
              {isVisible ? (
                <div className={`${isDark ? 'bg-green-900/30 border-green-500/30' : 'bg-green-50 border-green-200'} border rounded-lg p-3 sm:p-4 transition-colors duration-300`}>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-green-600 font-semibold text-xs sm:text-sm">Answer:</span>
                  </div>
                  <p className={`leading-relaxed text-sm sm:text-base ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>{answerText}</p>
                </div>
              ) : (
                <div className={`${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-100 border-gray-300'} border rounded-lg p-3 sm:p-4 transition-colors duration-300`}>
                  <div className="flex items-center space-x-2">
                    <EyeOff className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                    <span className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Answer is hidden</span>
                  </div>
                </div>
              )}

              <button
                onClick={() => toggleAnswer(id)}
                className={`flex items-center justify-center sm:justify-start space-x-2 px-4 py-2 rounded-lg transition-all text-sm sm:text-base w-full sm:w-auto ${
                  isVisible
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {isVisible ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>Hide Answer</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Show Answer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };


  return (
    <div className="min-h-screen theme-bg theme-text font-nunito transition-colors duration-300">
      {/* Header */}
      <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm border-b p-3 sm:p-4 flex items-center space-x-3 sm:space-x-4 transition-colors duration-300`}>
        <button
          onClick={goBackToMenu}
          className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
        >
          <ArrowLeft className={`w-5 h-5 sm:w-6 sm:h-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className={`text-base sm:text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'} truncate`}>{chapterTitle}</h1>
          <p className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} truncate`}>Q&A Worksheet</p>
        </div>
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500 to-emerald-400 rounded-full flex items-center justify-center flex-shrink-0">
          <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
      </div>

      {/* Generate Button */}
      <div className="max-w-4xl mx-auto px-3 sm:px-6 mt-4 sm:mt-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={generateQuestions}
            disabled={loading}
            className="flex items-center justify-center sm:justify-start space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl shadow transition-all disabled:opacity-50 w-full sm:w-auto"
          >
            <RefreshCcw className="w-4 h-4" />
            <span className="text-sm sm:text-base">{loading ? "Generating..." : "Generate more Q&A "}</span>
          </button>
        </div>
      </div>
      
      {/* --- Q&A List Section --- */}
      <div className="p-3 sm:p-4 lg:p-6 max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {questions.length > 0 && (
          <>
            <div className="space-y-4 sm:space-y-6">
              {questions.map((q, index) => {
                const questionId = q._id || `generated-${index}`;
                return (
                  <QuestionItem 
                    key={questionId} 
                    index={index} 
                    questionText={q.question} 
                    answerText={q.answer} 
                    id={questionId} 
                  />
                );
              })}
            </div>
          </>
        )}

        {questions.length === 0 && !loading && (
          <div className={`p-6 text-center rounded-xl border border-dashed ${isDark ? 'border-gray-700 text-gray-400' : 'border-gray-300 text-gray-600'} mt-10`}>
            <FileText className="w-8 h-8 mx-auto mb-3" />
            <p className="text-base font-medium">Click **"Generate Q&A List"** above to create a worksheet.</p>
          </div>
        )}
      
      </div>
    </div>
  );
}