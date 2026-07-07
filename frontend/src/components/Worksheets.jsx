import React, { useState, useRef, useEffect, useMemo } from 'react'; // Added useMemo
import { ArrowLeft, RefreshCcw, Printer, Download } from 'lucide-react';
import api from '../api/client';
import { useTheme } from '../contexts/ThemeContext';
import { useWorksheet } from '../contexts/WorksheetContext';

export default function Worksheets({ goBackToMenu, chapterId, chapterContent }) {
  const { isDark } = useTheme();
  const { getWorksheet, saveWorksheet } = useWorksheet();

  // Memoize the cache key since chapterId/chapterContent rarely change
  const cacheKey = useMemo(() => {
    if (chapterId) return chapterId;
    if (chapterContent?.id) return chapterContent.id;
    if (chapterContent?.title) return `content-${chapterContent.title}`;
    return null;
  }, [chapterId, chapterContent]);


  // 1. FIX: Initialize assessment state directly from the cache
  // This ensures the worksheet shows up instantly on refresh if it exists.
  const [assessment, setAssessment] = useState(() => {
    if (cacheKey) {
      return getWorksheet(cacheKey);
    }
    return null;
  });

  const [loading, setLoading] = useState(false);
  const [showAnswerSheet, setShowAnswerSheet] = useState(false);
  const printRef = useRef();

  // 2. Remove the original useEffect which was used for initialization.
  // The logic is now in the useState initializer. The existing useEffect
  // that runs only on mount is no longer needed.


  const [config, setConfig] = useState({
    mcqs: 5,
    trueFalse: 5,
    fillups: 5,
    qa: 5
  });

  const handleConfigChange = (type, value) => {
    // Ensure value is between 0 and 10
    const numValue = Math.max(0, Math.min(10, parseInt(value) || 0));
    setConfig(prev => ({
      ...prev,
      [type]: numValue
    }));
  };

  const generateAssessment = async () => {
    if (!cacheKey) return; // Use the derived cacheKey
    if (!chapterId && !chapterContent) return;

    try {
      setLoading(true);
      const payload = chapterContent ? { chapterContent, config } : { chapterId, config };
      const { data } = await api.post('/api/assessment', payload);
      const assessmentData = data.assessment;
      setAssessment(assessmentData);
      setShowAnswerSheet(false);

      // Save to context for future use
      if (cacheKey) {
        saveWorksheet(cacheKey, assessmentData);
      }
    } catch (error) {
      console.error('Error generating assessment:', error);
      alert('Failed to generate worksheet. Check console for error.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'width=800,height=600');
    const content = printRef.current.innerHTML;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${chapterContent?.title || 'Worksheet'}</title>
          <style>
            /* --- Base Print Styles for Structure --- */
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.1;
              color: #333;
              padding: 10px; /* Reduced initial padding */
              background: white;
            }
            .print-header {
              text-align: center;
              margin-bottom: 20px;
              border-bottom: 2px solid #1f2937;
              padding-bottom: 10px;
            }
            .print-header h1 {
              margin: 0;
              font-size: 24px;
              color: #1f2937;
            }
            .print-header p {
              margin: 3px 0 0 0;
              color: #666;
              font-size: 13px;
            }
            .section {
              margin-bottom: 30px; 
              page-break-inside: avoid;
            }
            .section-title {
              font-size: 16px; /* Slightly smaller title */
              font-weight: bold;
              color: #1f2937;
              margin-bottom: 10px;
              padding-bottom: 5px;
              border-left: 4px solid #10B981;
              padding-left: 8px;
            }
            
            /* Hide the decorative box/padding around questions in print view */
            .question-container-print-optimized {
              margin-bottom: 10px !important;
              padding: 0 !important;
              border: none !important;
            }
            
            /* --- Individual Question Type Styles --- */

            /* MCQ Options (keep them wrapped but tighter) */
            ul.print-options {
              display: flex !important;
              flex-wrap: wrap !important;
              gap: 10px 25px !important; /* Tighter gap */
              list-style: none !important;
              padding-left: 20px;
              margin-top: 5px;
              margin-bottom: 5px;
              font-size: 14px;
            }
            ul.print-options li {
              display: inline-block !important;
              margin: 0 !important;
            }
            
            /* True/False (make it one line) */
            .true-false-container {
              margin-top: 5px; 
              margin-bottom: 10px;
              display: inline-flex; /* Use inline-flex to keep options next to text */
              gap: 15px;
              font-size: 14px;
              margin-left: 15px;
            }
            .true-false-container label {
                padding: 2px 10px; /* Smaller boxes */
                border: 1px solid #ccc;
                border-radius: 4px;
            }

            /* Fill in the Blanks */
            .fill-blank-item {
              margin-top: 5px; 
              margin-bottom: 10px;
              font-size: 15px;
            }
            .fill-blank {
              border-bottom: 1px dashed #1f2937; /* Lighter line */
              display: inline-block;
              min-width: 120px; /* Slightly narrower blank */
              text-align: center;
              margin: 0 4px;
            }

            /* Short Answer (lines closer together) */
            .short-answer-spacing {
              margin-top: 10px;
              margin-bottom: 10px;
              padding-bottom: 5px;
            }
            .short-answer-line-container {
                margin-left: 20px;
            }
            .short-answer-line {
              border-bottom: 1px solid #aaa;
              height: 1.1em; /* Smaller line height */
              margin-top: 0.8em;
              margin-bottom: 0.8em; /* Tighter vertical spacing */
            }

            /* --- Page Break Control --- */
            .page-break-after {
              display: none; /* Hide in screen view */
            }

            /* --- Print Media Query (Final Optimization) --- */
            @media print {

            @page {
                margin: .5cm;
              }
              body { 
               margin: 1cm .6cm; 
                  padding: 0;
              }
              .no-print { display: none; }
              .section { 
                page-break-inside: avoid;
                margin-bottom: 20px; /* Reduced space between sections */
              }
              /* Ensure enough space between questions within a section */
              .section > div > div {
                  margin-bottom: 12px !important; /* Very tight space between questions */
                  padding: 0;
              }
              .page-break-after {
                display: block; /* Make it visible/functional only in print */
                page-break-after: always; /* Force a break */
              }
            }
          </style>
        </head>
        <body>
          ${content}
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 250);
  };

  const QuestionSection = ({ title, icon, color, children }) => (
    // Note: The print styling will override most of this container for print view
    <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm rounded-2xl p-6 border transition-colors duration-300`}>
      <h3 className={`text-xl font-bold mb-6 flex items-center space-x-3 pb-3 border-b-2 ${isDark ? 'border-gray-700' : 'border-gray-200'}`} style={{ color }}>
        <span className="text-2xl">{icon}</span>
        <span>{title}</span>
      </h3>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen theme-bg theme-text font-nunito transition-colors duration-300">
      {/* Header (No change needed) */}
      <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm border-b p-4 sm:p-6 flex items-center justify-between transition-colors duration-300 sticky top-0 z-40`}>
        <div className="flex items-center space-x-4">
          <button
            onClick={goBackToMenu}
            className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
          >
            <ArrowLeft className={`w-6 h-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </button>
          <div>
            <h1 className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Worksheets Generator</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{chapterContent?.title || 'Assessment'}</p>
          </div>
        </div>
        {assessment && (
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"
              title="Print worksheet"
            >
              <Printer className="w-5 h-5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              onClick={() => setShowAnswerSheet(!showAnswerSheet)}
              className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-all"
            >
              <Download className="w-5 h-5" />
              <span className="hidden sm:inline">{showAnswerSheet ? 'Hide' : 'Show'} Answers</span>
            </button>
          </div>
        )}
      </div>

      {/* Configuration & Generate Button */}
      {!assessment && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm rounded-2xl p-8 border mb-8`}>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="text-2xl">⚙️</span>
              Configure Worksheet
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
              {/* MCQs Config */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="font-semibold flex items-center gap-2">
                    <span className="text-blue-500">📝</span> Multiple Choice
                  </label>
                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm font-bold min-w-[30px] text-center">
                    {config.mcqs}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={config.mcqs}
                  onChange={(e) => handleConfigChange('mcqs', e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0</span>
                  <span>5</span>
                  <span>10</span>
                </div>
              </div>

              {/* True/False Config */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="font-semibold flex items-center gap-2">
                    <span className="text-green-500">✓/✗</span> True / False
                  </label>
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-bold min-w-[30px] text-center">
                    {config.trueFalse}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={config.trueFalse}
                  onChange={(e) => handleConfigChange('trueFalse', e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0</span>
                  <span>5</span>
                  <span>10</span>
                </div>
              </div>

              {/* Fill-ups Config */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="font-semibold flex items-center gap-2">
                    <span className="text-purple-500">✏️</span> Fill in Blanks
                  </label>
                  <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-sm font-bold min-w-[30px] text-center">
                    {config.fillups}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={config.fillups}
                  onChange={(e) => handleConfigChange('fillups', e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0</span>
                  <span>5</span>
                  <span>10</span>
                </div>
              </div>

              {/* Q&A Config */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="font-semibold flex items-center gap-2">
                    <span className="text-red-500">📋</span> Short Q&A
                  </label>
                  <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-bold min-w-[30px] text-center">
                    {config.qa}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={config.qa}
                  onChange={(e) => handleConfigChange('qa', e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0</span>
                  <span>5</span>
                  <span>10</span>
                </div>
              </div>
            </div>

            <button
              onClick={generateAssessment}
              disabled={loading}
              className="flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-8 py-4 rounded-xl shadow-lg transition-all disabled:opacity-50 w-full text-lg font-bold transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <RefreshCcw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Generating Worksheet...' : 'Generate Worksheet'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Print Content Container */}
      <div ref={printRef} className="print-content">
        {assessment && !showAnswerSheet && (
          <div className={`${isDark ? 'bg-gray-950' : 'bg-gray-50'} transition-colors duration-300`}>
            {/* Print Header - Visible only in print */}
            <div className="hidden print:block print-header p-6 text-center border-b-4 border-gray-800 mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Worksheet</h1>
              <p className="text-gray-600">Chapter: {chapterContent?.title || 'Assessment'}</p>
              <p className="text-gray-500 text-xl">Name :__________________       Roll No:____      Class:_____    Marks:_____      Teacher's Sign:___________</p>
            </div>

            <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8 print:space-y-3">

              {/* MCQs */}
              {Array.isArray(assessment.mcqs) && assessment.mcqs.length > 0 && (
                <QuestionSection title="Multiple Choice Questions" icon="📝" color="#3b82f6">
                  {assessment.mcqs.map((item, idx) => (
                    // Added class for print optimization
                    <div key={`mcq-${idx}`} className={`${isDark ? 'bg-gray-800/50' : 'bg-gray-50'} p-1 rounded-lg border ${isDark ? 'border-gray-700' : 'border-gray-200'} min-h-[1px] question-container-print-optimized`}>
                      <div className="font-semibold text-base mb-1">
                        <span className="font-bold text-blue-600 mr-2">{idx + 1}.</span>
                        <span className="inline">{item.question}</span>
                      </div>
                      <ul className="flex flex-wrap  gap-x-10 gap-y-3 ml-6 print-options">
                        {item.options?.map((opt, i) => (
                          <li key={`mcq-${idx}-opt-${i}`} className="text-sm">
                            <span className="font-bold text-blue-600">{String.fromCharCode(65 + i)}.</span> <span className="inline">{opt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </QuestionSection>
              )}

              {/* True / False */}
              {Array.isArray(assessment.trueFalse) && assessment.trueFalse.length > 0 && (
                <QuestionSection title="True or False" icon="✓/✗" color="#408a33">
                  {assessment.trueFalse.map((item, idx) => (
                    // Added class for print optimization
                    <div key={`tf-${idx}`} className={`${isDark ? 'bg-gray-800/50' : 'bg-gray-50'} p-1 rounded-lg border ${isDark ? 'border-gray-700' : 'border-gray-200'} min-h-[1px] question-container-print-optimized`}>
                      <div className="font-semibold text-base mb-1 flex items-baseline">
                        <span className="font-bold text-yellow-600 mr-2">{idx + 1}.</span>
                        <span className="inline">{item.statement}</span>
                        {/* Applying compact print spacing class here, removed outer flex */}

                      </div>
                    </div>
                  ))}
                </QuestionSection>
              )}

              {/* VVVVVVVVVVVVVV  PAGE BREAK INSERTED HERE VVVVVVVVVVVVVV */}
              {Array.isArray(assessment.trueFalse) && assessment.trueFalse.length > 0 && Array.isArray(assessment.fillups) && assessment.fillups.length > 0 && (
                <div className="page-break-after"></div>
              )}
              {/* ^^^^^^^^^^^^^^  PAGE BREAK INSERTED HERE ^^^^^^^^^^^^^^ */}

              {/* Fill in the Blanks */}
              {Array.isArray(assessment.fillups) && assessment.fillups.length > 0 && (
                <QuestionSection title="Fill in the Blanks" icon="✏️" color="#a855f7">
                  {assessment.fillups.map((item, idx) => (
                    // Added class for print optimization
                    <div key={`fill-${idx}`} className={`${isDark ? 'bg-gray-800/50' : 'bg-gray-50'} p-1 rounded-lg border ${isDark ? 'border-gray-700' : 'border-gray-200'} min-h-[1px] fill-blank-item question-container-print-optimized`}>
                      <div className="font-semibold text-base">
                        <span className="font-bold text-purple-600 mr-2">{idx + 1}.</span>
                        <span className="inline ">
                          {item.sentence.split('__________').map((part, i) => (
                            <span key={i}>
                              {part}
                              {i < item.sentence.split('__________').length - 1 && <span className="fill-blank"></span>}
                            </span>
                          ))}
                        </span>
                      </div>
                    </div>
                  ))}
                </QuestionSection>
              )}

              {/* Short Q&A */}
              {Array.isArray(assessment.qa) && assessment.qa.length > 0 && (
                <QuestionSection title="Short Answer Questions" icon="📋" color="#ef4444">
                  {assessment.qa.map((item, idx) => (
                    // Added class for print optimization
                    <div key={`qa-${idx}`} className={`${isDark ? 'bg-gray-800/50' : 'bg-gray-50'}  rounded-lg border ${isDark ? 'border-gray-700' : 'border-gray-200'} short-answer-spacing question-container-print-optimized`}>
                      <div className="font-semibold  text-base mb-1">
                        <span className="font-bold text-red-600 mr-2">{idx + 1}.</span>
                        <span className="inline">{item.question}</span>
                      </div>

                    </div>
                  ))}
                </QuestionSection>
              )}
            </div>
          </div>
        )}

        {/* Answer Sheet (No major changes needed as this isn't the primary print concern) */}
        {assessment && showAnswerSheet && (
          <div className={`${isDark ? 'bg-gray-950' : 'bg-gray-50'} transition-colors duration-300`}>
            <div className="hidden print:block print-header p-6 text-center border-b-4 border-green-700 mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Answer Sheet</h1>
              <p className="text-gray-600">Chapter: {chapterContent?.title || 'Assessment'}</p>
            </div>

            <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
              {/* MCQ Answers */}
              {Array.isArray(assessment.mcqs) && assessment.mcqs.length > 0 && (
                <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm rounded-2xl p-6 border`}>
                  <h3 className="text-xl font-bold mb-6 text-blue-600 pb-3 border-b-2 border-blue-200">📝 Multiple Choice Questions - Answers</h3>
                  <div className="space-y-3">
                    {assessment.mcqs.map((item, idx) => (
                      <div key={`mcq-ans-${idx}`} className={`${isDark ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200'} p-4 rounded-lg border-l-4`}>
                        <div className="flex items-start space-x-3">

                          <div className="flex-1">

                            <p className="text-sm text-gray-600 mb-1">
                              <span className="font-bold text-lg text-green-600">{idx + 1}.
                              </span>{item.question}</p>
                            <p className="font-bold text-lg text-green-700">✓ {item.answer}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* T/F Answers */}
              {Array.isArray(assessment.trueFalse) && assessment.trueFalse.length > 0 && (
                <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm rounded-2xl p-6 border`}>
                  <h3 className="text-xl font-bold mb-6 text-yellow-600 pb-3 border-b-2 border-yellow-200">✓/✗ True or False - Answers</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {assessment.trueFalse.map((item, idx) => (
                      <div key={`tf-ans-${idx}`} className={`${isDark ? `${item.answer ? 'bg-green-900/20 border-green-700' : 'bg-red-900/20 border-red-700'}` : `${item.answer ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`} p-3 rounded-lg border-l-4`}>
                        <p className="text-sm font-semibold mb-1">{idx + 1}. {item.statement}</p>
                        <p className={`font-bold text-lg ${item.answer ? 'text-green-700' : 'text-red-700'}`}>
                          {item.answer ? '✓ True' : '✗ False'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fill Up Answers */}
              {Array.isArray(assessment.fillups) && assessment.fillups.length > 0 && (
                <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm rounded-2xl p-6 border`}>
                  <h3 className="text-xl font-bold mb-6 text-purple-600 pb-3 border-b-2 border-purple-200">✏️ Fill in the Blanks - Answers</h3>
                  <div className="space-y-3">
                    {assessment.fillups.map((item, idx) => (
                      <div key={`fill-ans-${idx}`} className={`${isDark ? 'bg-purple-900/20 border-purple-700' : 'bg-purple-50 border-purple-200'} p-4 rounded-lg border-l-4`}>
                        <p className="text-lg text-gray-600 mb-2">{idx + 1}. {item.sentence}</p>
                        <p className="font-bold text-lg text-purple-700">Answer: <span className="text-purple-600">{item.answer}</span></p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Q&A Answers */}
              {Array.isArray(assessment.qa) && assessment.qa.length > 0 && (
                <div className={`${isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'} backdrop-blur-sm rounded-2xl p-6 border`}>
                  <h3 className="text-xl font-bold mb-6 text-red-600 pb-3 border-b-2 border-red-200">📋 Short Answer Questions - Answers</h3>
                  <div className="space-y-4">
                    {assessment.qa.map((item, idx) => (
                      <div key={`qa-ans-${idx}`} className={`${isDark ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-200'} p-4 rounded-lg border-l-4`}>
                        <p className="font-bold mb-2 text-gray-800">{idx + 1}. {item.question}</p>
                        <p className="text-gray-700 leading-relaxed">{item.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}