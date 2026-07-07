import React, { useState } from 'react';
import { ArrowLeft, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { generateLessonPlan } from '../services/lessonPlanService';
import LessonPlanView from './LessonPlanView';

/**
 * @param {Object} props
 * @param {Function} props.goBackToMenu
 * @param {Object} props.chapter
 */
export default function LessonPlan({ goBackToMenu, chapter }) {
  const [selectedDays, setSelectedDays] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lessonPlanData, setLessonPlanData] = useState(null);
  const [error, setError] = useState(null);

  const dayOptions = [
    { value: 1, label: '1 Day', color: 'from-purple-500 to-indigo-600', icon: '✨' }, // Changed Icon for visual refresh
    { value: 2, label: '2 Days', color: 'from-blue-500 to-cyan-600', icon: '📚' }, // Changed Icon for visual refresh
    { value: 3, label: '3 Days', color: 'from-green-500 to-emerald-600', icon: '💡' }, // Changed Icon for visual refresh
    { value: 4, label: '4 Days', color: 'from-yellow-500 to-orange-600', icon: '🧠' }, // Changed Icon for visual refresh
    { value: 5, label: '5 Days', color: 'from-red-500 to-pink-600', icon: '🚀' }, // Changed Icon for visual refresh
    { value: 6, label: '6 Days', color: 'from-violet-500 to-purple-600', icon: '🗓️' },
  ];

  const handleDaySelect = async (days) => {
    setSelectedDays(days);
    setIsGenerating(true);
    setError(null);

    try {
      // Simulate network delay for better UX in dev mode
      // await new Promise(resolve => setTimeout(resolve, 3000)); 

      const lessonPlan = await generateLessonPlan(chapter, days);
      setLessonPlanData(lessonPlan);
    } catch (err) {
      console.error('Error generating lesson plan:', err);
      setError(err.message || 'Failed to generate lesson plan. Please try again.');
      setSelectedDays(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBack = () => {
    if (lessonPlanData) {
      // If viewing lesson plan, go back to day selector
      setLessonPlanData(null);
      setSelectedDays(null);
    } else {
      // If on day selector, go back to menu
      goBackToMenu();
    }
  };

  // Show generated lesson plan
  if (lessonPlanData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-2 px-4">
        <button
          onClick={handleBack}
          className="mb-2 flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 text-gray-700 hover:text-gray-900 border border-gray-100"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Day Selection</span>
        </button>
        <LessonPlanView data={lessonPlanData} />
      </div>
    );
  }

  // Show day selector or loading
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Animated background - Slight adjustments to colors and size for better depth */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-40 h-40 bg-purple-500/15 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute top-20 right-20 w-52 h-52 bg-cyan-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/4 w-44 h-44 bg-pink-500/15 rounded-full blur-2xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 sm:py-2"> {/* Increased vertical padding */}
        {/* Header */}
        <div className="mb-8"> {/* Increased margin bottom */}
          <button
            onClick={handleBack}
            className="mb-8 flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-lg rounded-xl hover:bg-white/20 transition-all duration-300 border border-white/10 hover:border-white/30" // Enhanced button styles
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold text-sm sm:text-base">Back to Menu</span>
          </button>

          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-4 tracking-tight bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent"> {/* Stronger gradient for title */}
              Generate Lesson Plan
            </h1>
            <p className="text-xl sm:text-2xl font-light text-gray-200 mb-3"> {/* Lighter font weight for better hierarchy */}
              {chapter?.title || 'Chapter'}
            </p>
            <p className="text-base text-gray-400 max-w-xl mx-auto">
              Choose the duration in days to create your personalized, comprehensive lesson plan.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-3xl mx-auto mb-10 bg-red-500/15 border border-red-500/40 rounded-2xl p-5 flex items-start gap-4 shadow-xl shadow-red-500/10"> {/* Enhanced error styles */}
            <AlertCircle className="w-7 h-7 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-red-300 mb-1 text-lg">Generation Failed</h3>
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isGenerating && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-16 text-center border border-white/30 shadow-2xl shadow-purple-500/30"> {/* Enhanced loading styles */}
              <Loader2 className="w-20 h-20 animate-spin mx-auto mb-8 text-purple-400" />
              <h2 className="text-3xl font-bold mb-3">Generating Your Lesson Plan...</h2>
              <p className="text-gray-300 mb-4 text-lg">
                Building a high-quality {selectedDays}-day curriculum now.
              </p>
              <p className="text-sm text-gray-400 font-mono">
                ETA: 10-30 seconds
              </p>
            </div>
          </div>
        )}

        {/* Day Selection Grid */}
        {!isGenerating && (
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8"> {/* Increased gap and more flexible columns */}
              {dayOptions.map((option, index) => (
                <button
                  key={option.value}
                  onClick={() => handleDaySelect(option.value)}
                  className="group relative bg-white/5 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-white/10 hover:border-white/50 transition-all duration-300 hover:scale-[1.03] hover:shadow-3xl hover:shadow-purple-500/30 overflow-hidden text-left" // Enhanced card styles
                  style={{
                    animationDelay: `${index * 80}ms`, // Faster animation delay
                    animationFillMode: 'both'
                  }}
                >
                  {/* Gradient overlay on hover - Increased opacity for more pop */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-20 rounded-3xl transition-opacity duration-300`}></div>

                  <div className="relative z-10">
                    {/* Icon - Increased size and added subtle bounce on hover */}
                    <div className="text-7xl mb-4 transform group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 ease-out">
                      {option.icon}
                    </div>

                    {/* Label - Bolder and clearer */}
                    <h3 className="text-3xl font-extrabold mb-1 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                      {option.label}
                    </h3>

                    {/* Description - More contextual and lighter */}
                    <p className="text-gray-400 text-base font-light">
                      A comprehensive plan divided into {option.value} structured parts.
                    </p>

                    {/* Call to action element (small tag) */}
                    <span className={`mt-4 inline-block px-3 py-1 text-xs font-semibold rounded-full text-white bg-gradient-to-r ${option.color} shadow-lg shadow-current/20`}>
                      <Calendar className="w-3 h-3 inline-block mr-1 align-sub" /> {option.value} {option.value === 1 ? 'DAY PLAN' : 'DAYS FOCUS'}
                    </span>
                  </div>

                  {/* Hover effect ring - More defined outer ring */}
                  <div className="absolute inset-0 rounded-3xl ring-4 ring-purple-500/0 group-hover:ring-purple-500/70 transition-all duration-300 pointer-events-none"></div>
                </button>
              ))}
            </div>

            {/* Info Box - More prominent and using a softer color */}
            <div className="mt-16 max-w-4xl mx-auto bg-fuchsia-500/10 border border-fuchsia-500/30 rounded-2xl p-7 shadow-xl shadow-fuchsia-500/10">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-fuchsia-500/20 rounded-xl flex items-center justify-center border border-fuchsia-400/30">
                  <Calendar className="w-7 h-7 text-fuchsia-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-fuchsia-300 mb-3 text-xl tracking-wide">AI Lesson Plan Generation</h3>
                  <ul className="text-base text-gray-300 space-y-2 list-none p-0">
                    <li className="flex items-start">
                      <span className="text-fuchsia-400 mr-2 font-bold">•</span> Select the total number of days for chapter completion.
                    </li>
                    <li className="flex items-start">
                      <span className="text-fuchsia-400 mr-2 font-bold">•</span> A detailed, day-by-day plan with clear objectives is created by the AI.
                    </li>
                    <li className="flex items-start">
                      <span className="text-fuchsia-400 mr-2 font-bold">•</span> Every session includes core components: Introduction, Exploration, Conclusion, and Assignment.
                    </li>
                    <li className="flex items-start">
                      <span className="text-fuchsia-400 mr-2 font-bold">•</span> The final plan can be exported as a printable PDF.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}