import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, FileText, MessageCircle, ChevronRight, Book, Video, ClipboardList } from 'lucide-react';
import { PropagateLoader } from 'react-spinners';
import api from './api/client.js';
import ThemeToggle from './components/ThemeToggle';

// Lazy load components
const Learn = React.lazy(() => import('./components/Learn'));
const LessonPlan = React.lazy(() => import('./components/LessonPlan'));
const Test = React.lazy(() => import('./components/Test'));
const Worksheets = React.lazy(() => import('./components/Worksheets'));
const AskMeAnything = React.lazy(() => import('./components/AskMeAnything'));
const AskAboutChapter = React.lazy(() => import('./components/AskAboutChapter'));
const ScanQuestion = React.lazy(() => import('./components/ScanQuestion'));
const VideoSection = React.lazy(() => import('./components/VideoSection'));

function App() {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [chapterData, setChapterData] = useState(null);
  const [currentView, setCurrentView] = useState('menu');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const [questions, setQuestions] = useState([]);
  const messagesEndRef = useRef(null);


  useEffect(() => {
    if (!chapterId) return;
    api.get(`/api/chapter/${chapterId}`)
      .then((res) => setChapterData(res.data))
      .catch(err => console.error('Error fetching chapter:', err));
  }, [chapterId]);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.get(`/api/questions/${chapterId}`);
        setQuestions(res.data);
      } catch (error) {
        console.error('Error fetching questions:', error);
      }
    };

    if (chapterId) fetchQuestions();
  }, [chapterId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle browser back button - sync URL with currentView state
  useEffect(() => {
    if (!chapterId) return;

    const path = location.pathname;
    // Extract the view from path like /123/learn -> learn
    const pathParts = path.split('/').filter(Boolean);
    const currentChapterId = pathParts[0];
    const viewFromPath = pathParts[1]; // The view name after chapterId

    // Map URL paths to view states
    const viewMap = {
      'learn': 'learn',
      'lessonPlan': 'lessonPlan',
      'video': 'video',
      'test': 'test',
      'worksheets': 'worksheets',
      'chat': 'chat',
      'askAboutChapter': 'askAboutChapter',
      'scanQuestion': 'scanQuestion'
    };

    // Only update if chapterId matches (to avoid conflicts when navigating between chapters)
    if (currentChapterId === chapterId) {
      // If we're on a sub-route and it's different from current view, update it
      if (viewFromPath && viewMap[viewFromPath] && viewMap[viewFromPath] !== currentView) {
        setCurrentView(viewMap[viewFromPath]);
      } else if (!viewFromPath || viewFromPath === chapterId) {
        // We're back at the main menu
        if (currentView !== 'menu') {
          setCurrentView('menu');
        }
      }
    }
  }, [location.pathname, chapterId, currentView]);

  const handleOptionClick = (optionId) => {
    if (optionId === 'ask') {
      setCurrentView('chat');
      navigate(`/${chapterId}/chat`, { replace: false });
      const welcomeMessage = {
        id: Date.now(),
        text: `Hi! Brainzo.ai is here to help you, so please tell me any topic so i can explain you.`,
        isUser: false,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    } else if (optionId === 'askChapter') {
      setCurrentView('askAboutChapter');
      navigate(`/${chapterId}/askAboutChapter`, { replace: false });
      const welcomeMessage = {
        id: Date.now(),
        text: `Hi! brainzo.ai is here to help you with "${chapterData?.title}". Ask me anything about this specific chapter and I'll provide detailed explanations.`,
        isUser: false,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    } else if (optionId === 'lessonPlan') {
      setCurrentView('lessonPlan');
      navigate(`/${chapterId}/lessonPlan`, { replace: false });
    } else if (optionId === 'learn') {
      setCurrentView('learn');
      navigate(`/${chapterId}/learn`, { replace: false });
    } else if (optionId === 'video') {
      setCurrentView('video');
      navigate(`/${chapterId}/video`, { replace: false });
    } else if (optionId === 'test') {
      setCurrentView('test');
      navigate(`/${chapterId}/test`, { replace: false });
      setQuestions(prev => prev.map(q => ({ ...q, showAnswer: false })));
    } else if (optionId === 'worksheets') {
      setCurrentView('worksheets');
      navigate(`/${chapterId}/worksheets`, { replace: false });
    } else if (optionId === 'scanQuestion') {
      setCurrentView('scanQuestion');
      navigate(`/${chapterId}/scanQuestion`, { replace: false });
    }
  };

  // Language detector utility
  const detectLanguage = (text) => {
    // Simple heuristic to detect Hindi/Hinglish content
    const hindiPattern = /[\u0900-\u097F]/;
    const hinglishPatterns = [
      /\b(kya|hai|hoon|hain|main|aap|tumhe|mujhe|kaise|kahan|kab|kyun|jo|ka|ke|ki|se|me|ko|ne|par|woh|yeh|iska|uska|mere|tere|humara|tumhara)\b/i,
      /\b(accha|theek|sahi|galat|samjha|samjhi|batao|bolo|suniye|dekho|liye|wala|wali|vale)\b/i
    ];

    if (hindiPattern.test(text)) {
      return 'hindi';
    }

    for (const pattern of hinglishPatterns) {
      if (pattern.test(text)) {
        return 'hinglish';
      }
    }

    return 'english';
  };

  const handleSendMessage = async () => {
    if (inputText.trim() === '') return;

    const language = detectLanguage(inputText);

    const userMessage = {
      id: Date.now(),
      text: inputText,
      isUser: true,
      timestamp: new Date(),
      language: language
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const res = await api.post('/api/ask', {
        question: inputText,
        language: language
      });

      const botResponse = {
        id: Date.now() + 1,
        text: res.data.answer || "Sorry, I couldn't find an answer for that.",
        isUser: false,
        timestamp: new Date(),
        language: language
      };

      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, {
        id: Date.now() + 2,
        text: "Sorry, something went wrong while getting an answer.",
        isUser: false,
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleChapterQuestion = async (question) => {
    const language = detectLanguage(question);

    const userMessage = {
      id: Date.now(),
      text: question,
      isUser: true,
      timestamp: new Date(),
      language: language
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const res = await api.post('/api/ask-chapter', {
        question: question,
        chapterId: chapterId,
        chapterContent: {
          title: chapterData.title,
          content: chapterData.content || chapterData.description || '',
          id: chapterId
        },
        language: language
      });

      const botResponse = {
        id: Date.now() + 1,
        text: res.data.answer || "Sorry, I couldn't find an answer for that specific chapter.",
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      console.error('Error sending chapter question:', error);
      setMessages(prev => [...prev, {
        id: Date.now() + 2,
        text: "Sorry, something went wrong while getting an answer about this chapter.",
        isUser: false,
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSendMessage();
  };

  const toggleAnswer = (id) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, showAnswer: !q.showAnswer } : q));
  };

  const goBackToMenu = () => {
    setCurrentView('menu');
    setMessages([]);
    setInputText('');
    navigate(`/${chapterId}`, { replace: false });
  };

  const options = [
    {
      id: 'scanQuestion',
      title: 'Scan Question',
      description: 'Scan a question using your camera, crop it, and get a detailed answer ',
      icon: BookOpen, // You can change to a more appropriate icon if desired
      gradient: 'from-pink-500 to-red-600',
      glowColor: 'shadow-pink-500/30',
      borderGlow: 'hover:shadow-pink-500/50'
    },
    {
      id: 'lessonPlan',
      title: 'Lesson Plan',
      description: 'View the lesson plan and curriculum for this chapter',
      icon: ClipboardList,
      gradient: 'from-violet-500 to-purple-600',
      glowColor: 'shadow-violet-500/30',
      borderGlow: 'hover:shadow-violet-500/50'
    },
    {
      id: 'learn',
      title: 'Flipbook',
      description: 'View class subjects, summarize chapters, understand concepts and ask me doubts',
      icon: BookOpen,
      gradient: 'from-amber-500 to-orange-600',
      glowColor: 'shadow-amber-500/30',
      borderGlow: 'hover:shadow-amber-500/50',


    },
    {
      id: 'video',
      title: 'Video lecture',
      description: 'Watch educational videos related to this chapter',
      icon: Video,
      gradient: 'from-red-500 to-rose-600',
      glowColor: 'shadow-red-500/30',
      borderGlow: 'hover:shadow-red-500/50'
    },
    {
      id: 'test',
      title: 'Test yourself',
      description: "Let's test your knowledge. I will organize multiple choice questions for you",
      icon: FileText,
      gradient: 'from-emerald-500 to-green-600',
      glowColor: 'shadow-emerald-500/30',
      borderGlow: 'hover:shadow-emerald-500/50'
    },
    {
      id: 'worksheets',
      title: 'Worksheets Generator',
      description: 'Generate MCQs, True/False, Fill-ups, and Q&A with answers',
      icon: ClipboardList,
      gradient: 'from-slate-500 to-pink-400',
      glowColor: 'shadow-green-500/30',
      borderGlow: 'hover:shadow-green-500/50'
    },

    {
      id: 'askChapter',
      title: 'Ask About Chapter',
      description: 'Ask me specific questions about this chapter and get detailed explanations',
      icon: Book,
      gradient: 'from-purple-500 to-indigo-600',
      glowColor: 'shadow-purple-500/30',
      borderGlow: 'hover:shadow-purple-500/50'
    },
    {
      id: 'ask',
      title: 'Ask Me Anything',
      description: 'Ask me any doubt that you have and I will try my best to solve it',
      icon: MessageCircle,
      gradient: 'from-cyan-500 to-blue-600',
      glowColor: 'shadow-cyan-500/30',
      borderGlow: 'hover:shadow-cyan-500/50'
    },

  ];

  if (!chapterData) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <PropagateLoader size={16} color="#0aff23" />
      </div>
    );
  }

  if (currentView === 'lessonPlan') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <LessonPlan goBackToMenu={goBackToMenu} chapter={chapterData} />
      </Suspense>
    );
  }

  if (currentView === 'learn') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <Learn goBackToMenu={goBackToMenu} chapter={chapterData} />
      </Suspense>
    );
  }

  if (currentView === 'video') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <VideoSection goBackToMenu={goBackToMenu} />
      </Suspense>
    );
  }

  if (currentView === 'test') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <Test
          goBackToMenu={goBackToMenu}
          questions={questions}
          toggleAnswer={toggleAnswer}
          chapterId={chapterId}
          chapterContent={chapterData}
          setQuestions={setQuestions}
        />
      </Suspense>
    );
  }

  if (currentView === 'worksheets') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <Worksheets
          goBackToMenu={goBackToMenu}
          chapterId={chapterId}
          chapterContent={chapterData}
        />
      </Suspense>
    );
  }

  if (currentView === 'chat') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <AskMeAnything
          goBackToMenu={goBackToMenu}
          messages={messages}
          inputText={inputText}
          setInputText={setInputText}
          handleSendMessage={handleSendMessage}
          handleKeyPress={handleKeyPress}
          isTyping={isTyping}
          messagesEndRef={messagesEndRef}
          chapterName={chapterData.title}
        />
      </Suspense>
    );
  }

  if (currentView === 'askAboutChapter') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <AskAboutChapter
          goBackToMenu={goBackToMenu}
          chapterName={chapterData.title}
          chapterData={chapterData}
          chapterId={chapterId}
        />
      </Suspense>
    );
  }

  if (currentView === 'scanQuestion') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center"><PropagateLoader size={16} color="#0aff23" /></div>}>
        <ScanQuestion goBackToMenu={goBackToMenu} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen  theme-text font-nunito relative overflow-hidden">
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100 }}>
        <ThemeToggle />
      </div>
      {/* Responsive Test Indicator - Remove in production */}
      <div className="fixed top-0 left-0 z-50 bg-red-500 text-white text-xs px-2 py-1 rounded-br">
        <span className="sm:hidden">Mobile</span>
        <span className="hidden sm:block md:hidden">Small</span>
        <span className="hidden md:block lg:hidden">Medium</span>
        <span className="hidden lg:block xl:hidden">Large</span>
        <span className="hidden xl:block">XL</span>
      </div>

      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-16 h-16 sm:w-32 sm:h-32 bg-purple-500/5 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-20 right-20 w-20 h-20 sm:w-40 sm:h-40 bg-cyan-500/5 rounded-full blur-xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/4 w-18 h-18 sm:w-36 sm:h-36 bg-amber-500/5 rounded-full blur-xl animate-pulse delay-500"></div>
        <div className="absolute bottom-10 right-10 w-14 h-14 sm:w-28 sm:h-28 bg-emerald-500/5 rounded-full blur-xl animate-pulse delay-300"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="text-center mb-10 sm:mb-10">
          <h1 className="text-xl sm:text-3xl md:text-3xl font-bold underline text-white-400 mb-2">
            Chapter - {chapterData.title}
          </h1>
        </div>

        <div className="mb-8 sm:mb-12 flex items-center justify-center">
          <div className="relative">
            {/* Unique floating elements animation */}
            <div className="flex space-x-2 sm:space-x-3">
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-bounce shadow-lg shadow-purple-500/30"></div>
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-bounce delay-100 shadow-lg shadow-cyan-500/30"></div>
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full animate-bounce delay-200 shadow-lg shadow-emer-full animate-bounce delay-20ald-500/30"></div>
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full animate-bounce delay-300 shadow-lg shadow-amber-500/30"></div>
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-bounce shadow-lg shadow-purple-500/30"></div>
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-bounce delay-100 shadow-lg shadow-cyan-500/30"></div>
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full animate-bounce delay-200 shadow-lg shadow-emer-full animate-bounce delay-20ald-500/30"></div>
              <div className="w-3 h-3 sm:w-5 sm:h-5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full animate-bounce delay-300 shadow-lg shadow-amber-500/30"></div>
            </div>
            {/* Rotating ring */}

          </div>
        </div>

        <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl space-y-3 sm:space-y-4">
          {options.map((option, index) => {
            const IconComponent = option.icon;
            return (
              <button
                key={option.id}
                onClick={() => handleOptionClick(option.id)}
                className={`w-full p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gray-900/30 backdrop-blur-sm border border-gray-800/50 
                          hover:bg-gray-800/40 hover:border-gray-700/50 transition-all duration-300 
                          hover:shadow-xl ${option.borderGlow} group
                          transform-gpu animate-fade-in`}
                style={{
                  animationDelay: `${index * 150}ms`,
                  animationFillMode: 'both'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r ${option.gradient} rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg ${option.glowColor} group-hover:shadow-xl transition-all duration-300 group-hover:rotate-3`}>
                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h3 className="text-base sm:text-lg font-semibold theme-text mb-1 transition-colors truncate">
                      {option.title}
                    </h3>
                    <p className="text-xs sm:text-sm theme-text-secondary leading-relaxed transition-colors line-clamp-2">
                      {option.description}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 group-hover:text-white group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        } {
          
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        /* Smooth scroll behavior */
        html {
          scroll-behavior: smooth;
        }

        /* Custom cursor trail effect */
        body {
          cursor: default;
        }

        * {
          cursor: default !important;
        }

        /* Hover effects for interactive elements */
        button, a {
          position: relative;
          overflow: hidden;
        }

        button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
          transition: all 0.6s ease;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        button:hover::before {
          width: 300px;
          height: 300px;
        }

        /* Parallax scroll effect */
        .parallax-bg {
          transform: translateZ(0);
          backface-visibility: hidden;
        }

        /* Smooth transitions for all elements */
        * {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Custom animation for slow spin */
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
}

export default App;