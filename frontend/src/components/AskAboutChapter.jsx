import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Book, FileText, Lightbulb, HelpCircle, Loader2, Sparkles, Bot, User, MessageCircle, Zap, Mic, MicOff, Volume2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
const baseURL = import.meta.env.BASE_URL;

// Custom component to render formatted text
const FormattedText = ({ text }) => {
  const { isDark } = useTheme();

  const formatText = (text) => {
    if (!text) return '';

    // FIX: Updated regex to properly capture LaTeX and other markdown elements.
    // Use non-greedy match for $ and $$.
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\$\$[^\$]*\$\$|\$[^$]*\$|✅|•)/g);

    return parts.map((part, index) => {
      // Bold text **text**
      if (part.startsWith('**') && part.endsWith('**')) {
        const content = part.slice(2, -2);
        return (
          <span key={index} className={`font-bold ${isDark ? 'text-purple-300 bg-purple-900/30' : 'text-purple-700 bg-purple-100'} px-2 py-1 rounded-lg`}>
            {content}
          </span>
        );
      }

      // Inline code `code`
      if (part.startsWith('`') && part.endsWith('`')) {
        const content = part.slice(1, -1);
        return (
          <span key={index} className={`${isDark ? 'bg-gradient-to-r from-gray-700 to-gray-600 text-green-300 border-green-400/20' : 'bg-gradient-to-r from-gray-100 to-gray-200 text-green-700 border-green-300/50'} px-3 py-1 rounded-full font-mono text-sm border`}>
            {content}
          </span>
        );
      }

      // FIX: Math expressions $$...$$ (Display Math/Chemical Reactions)
      // The content will be rendered inside a <pre> tag to preserve formatting (like subscripts/superscripts if used in the input string).
      if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
        const content = part.slice(2, -2);
        return (
          <div key={index} className="my-3 overflow-x-auto">
             <pre className={`${isDark ? 'bg-gradient-to-r from-blue-900/40 to-indigo-900/40 text-blue-300 border-blue-400/30' : 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 border-blue-300/50'} px-3 py-2 rounded-xl font-mono border backdrop-blur-sm whitespace-pre-wrap text-left text-sm`}>
                {content}
             </pre>
          </div>
        );
      }

      // FIX: Inline math $...$ (Chemical notation or simple variables)
      if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
        const content = part.slice(1, -1);
        return (
          <span key={index} className={`${isDark ? 'bg-gradient-to-r from-blue-800/30 to-blue-900/30 text-blue-300' : 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700'} px-2 py-1 rounded-lg font-mono text-sm`}>
            {content}
          </span>
        );
      }

      
      
      // Check mark emoji
      if (part === '✅') {
        return (
          <span key={index} className="text-green-400 text-xl inline-block mx-2 animate-bounce">
            ✅
          </span>
        );
      }

      // Bullet points
      if (part === '•') {
        return (
          <span key={index} className="text-orange-400 font-bold mx-2 animate-pulse">
            •
          </span>
        );
      }

      // Regular text
      return <span key={index}>{part}</span>;
    });
  };

  // Split by lines and handle line breaks
  const lines = text.split('\n');

  return (
    <div className="space-y-3">
      {lines.map((line, lineIndex) => {
        // Handle headings (lines starting with bold text)
        if (line.trim().startsWith('**') && line.includes('**')) {
          const headingMatch = line.match(/^\*\*([^*]+)\*\*/);
          if (headingMatch) {
            const headingText = headingMatch[1];
            const remainingText = line.replace(/^\*\*([^*]+)\*\*/, '').trim();

            return (
              <div key={lineIndex} className="mb-4 transform hover:scale-[1.01] transition-transform duration-200">
                <div className="relative">
                  <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20' : 'bg-gradient-to-r from-purple-100 to-pink-100'} rounded-xl blur-lg`}></div>
                  <h3 className="relative text-xl font-bold theme-text px-4 py-3 rounded-xl border border-purple-400/30">
                    <Sparkles className="w-5 h-5 inline-block mr-2 text-purple-400" />
                    {headingText}
                  </h3>
                </div>
                {remainingText && (
                  <div className={`ml-6 mt-2 animate-fade-in ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                    {formatText(remainingText)}
                  </div>
                )}
              </div>
            );
          }
        }

        // Handle bullet points
        if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
          const bulletText = line.replace(/^[•-]\s*/, '').trim();
          return (
            <div key={lineIndex} className="flex items-start space-x-3 ml-6 mb-2 transform hover:translate-x-1 transition-transform duration-200">
              <div className="w-2 h-2 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full mt-2 animate-pulse"></div>
              <div className={`flex-1 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{formatText(bulletText)}</div>
            </div>
          );
        }

        // Handle examples with check marks
        if (line.includes('✅')) {
          return (
            <div key={lineIndex} className={`${isDark ? 'bg-gradient-to-r from-green-900/30 to-emerald-900/30 border-green-400/30' : 'bg-gradient-to-r from-green-100 to-emerald-100 border-green-300/50'} border rounded-xl p-4 ml-6 mb-3 backdrop-blur-sm transform hover:scale-[1.02] transition-all duration-200`}>
              <div className={`${isDark ? 'text-green-200' : 'text-green-800'}`}>{formatText(line)}</div>
            </div>
          );
        }

        // Regular lines
        if (line.trim()) {
          return (
            <div key={lineIndex} className={`leading-relaxed hover:opacity-80 transition-colors duration-200 ${isDark ? 'text-gray-200 hover:text-white' : 'text-gray-800 hover:text-gray-900'}`}>
              {formatText(line)}
            </div>
          );
        }

        // Empty lines for spacing
        return <div key={lineIndex} className="h-2"></div>;
      })}
    </div>
  );
};
// ... (The rest of AskAboutChapter component remains the same)

// Enhanced Loading Animation Component
const TypingIndicator = ({ isListening = false }) => {
  const [dots, setDots] = useState('');
  const { isDark } = useTheme();

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => {
        if (prev === '...') return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex justify-start animate-fade-in">
      <div className="relative">
        {/* Background */}
        <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20' : 'bg-gradient-to-r from-purple-100 to-blue-100'} rounded-2xl blur-lg animate-pulse`}></div>

        <div className={`relative ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-700 text-white' : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-900'} px-6 py-4 rounded-2xl rounded-bl-md border border-purple-500/30 backdrop-blur-sm`}>
          <div className="flex items-center space-x-4">
            {/* Bot avatar */}
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>

            {/* Animated dots */}
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-3 h-3 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-3 h-3 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>

            {/* Loading text with animated dots */}
            <div className="flex items-center space-x-2">
              <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
              <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {isListening ? `Listening${dots}` : `Analyzing chapter${dots}`}
              </span>
            </div>
          </div>

          {/* Enhanced progress bar */}
          <div className={`mt-3 w-full ${isDark ? 'bg-gray-600/50' : 'bg-gray-300/50'} rounded-full h-2 overflow-hidden`}>
            <div className="bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 h-2 rounded-full animate-pulse" style={{ width: '75%', background: 'linear-gradient(90deg, #8b5cf6, #3b82f6, #8b5cf6)', backgroundSize: '200% 100%', animation: 'gradient 2s ease-in-out infinite' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Voice Input Component
const VoiceInput = ({ onTranscript, isListening, onToggleListening, isDark }) => {
  const [animationIntensity, setAnimationIntensity] = useState(0);

  useEffect(() => {
    let animationInterval;
    if (isListening) {
      animationInterval = setInterval(() => {
        setAnimationIntensity(Math.random());
      }, 100);
    } else {
      setAnimationIntensity(0);
    }

    return () => {
      if (animationInterval) clearInterval(animationInterval);
    };
  }, [isListening]);

  return (
    <button
      onClick={onToggleListening}
      className="relative group"
      title={isListening ? "Stop listening" : "Start voice input"}
    >
      {/* Animated background for listening state */}
      {isListening && (
        <div
          className={`absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl blur-lg transition-all duration-300`}
          style={{ opacity: 0.3 + animationIntensity * 0.4 }}
        ></div>
      )}

      {/* Static background for non-listening state */}
      {!isListening && (
        <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300 opacity-75"></div>
      )}

      <div className={`relative transition-all duration-300 text-white p-4 rounded-2xl flex-shrink-0 hover:scale-105 active:scale-95 border ${
        isListening
          ? 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-red-400/30 animate-pulse'
          : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 border-green-400/30'
      }`}>
        {isListening ? (
          <div className="flex items-center space-x-1">
            <MicOff className="w-5 h-5" />
            {/* Voice level indicator */}
            <div className="flex space-x-1 ml-2">
              <div
                className="w-1 h-4 bg-white rounded-full transition-all duration-100"
                style={{ height: `${12 + animationIntensity * 8}px` }}
              ></div>
              <div
                className="w-1 h-4 bg-white rounded-full transition-all duration-100"
                style={{ height: `${8 + animationIntensity * 12}px` }}
              ></div>
              <div
                className="w-1 h-4 bg-white rounded-full transition-all duration-100"
                style={{ height: `${10 + animationIntensity * 10}px` }}
              ></div>
            </div>
          </div>
        ) : (
          <Mic className="w-5 h-5" />
        )}
      </div>
    </button>
  );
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

const AskAboutChapter = ({
  goBackToMenu,
  chapterName,
  chapterData,
  chapterId
}) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chapterLoaded, setChapterLoaded] = useState(false);
  const [processingQuestion, setProcessingQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isVoiceSupported, setIsVoiceSupported] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState('english');

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const { isDark } = useTheme();

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();

      const recognition = recognitionRef.current;
      recognition.continuous = false; // FIX: Set to false to handle each utterance separately
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // FIX: Changed lang to en-IN for better English/Hinglish transcription

      recognition.onstart = () => {
        console.log('Voice recognition started');
      };

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          }
        }
        if (finalTranscript) {
            // FIX: Set inputText with the final transcript and trigger send
            setTranscript('');
            const language = detectLanguage(finalTranscript);
            setDetectedLanguage(language);
            setInputText(finalTranscript);
            handleSendMessage(finalTranscript);
            setIsListening(false);
        } else {
            // Update the interim transcript for real-time display
            setTranscript(event.results[event.results.length - 1][0].transcript);
        }
      };

      recognition.onerror = (event) => {
        console.error('Voice recognition error:', event.error);
        setIsListening(false);
        let errorMessage = "🎤 **Voice Input Error** 🎤\n\n";
        switch(event.error) {
          case 'no-speech':
            errorMessage += "No speech detected. Please try speaking closer to your microphone.";
            break;
          case 'not-allowed':
            errorMessage += "Microphone access denied. Please allow microphone permissions and try again.";
            break;
          case 'network':
            errorMessage += "Network error. Please check your internet connection.";
            break;
          default:
            errorMessage += "Unable to recognize speech. Please try typing your question instead.";
        }
        const errorResponse = {
          id: Date.now(),
          text: errorMessage,
          isUser: false,
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorResponse]);
      };

      recognition.onend = () => {
          // FIX: The mic bug is fixed here.
          // When the recognition session ends, we check if we're still in the
          // listening state and restart it to allow for continuous input.
          console.log('Voice recognition ended');
          if (isListening) {
              recognition.start();
          } else {
              setIsListening(false);
          }
      };

      setIsVoiceSupported(true);
    } else {
      setIsVoiceSupported(false);
      console.log('Speech recognition not supported');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isListening]);

  // Initialize with welcome message and chapter loading
  useEffect(() => {
    const initializeChat = () => {
      const welcomeMessage = {
        id: Date.now(),
        text: `✨ **Welcome to Interactive Learning!** ✨

I've successfully loaded the chapter **"${chapterName}"** and I'm ready to help you explore its content!

🎯 **What I can help you with:**
• Detailed explanations of concepts
• Quick summaries and key points
• Real-world examples and applications
• Practice questions and clarifications
• Connections between different topics

${isVoiceSupported ? '🎤 **Voice Input Available:** You can also ask questions using voice input!' : ''}

💡 **Pro tip:** Feel free to ask follow-up questions or request different perspectives on any topic!`,
        isUser: false,
        timestamp: new Date()
      };

      setMessages([welcomeMessage]);
      setChapterLoaded(true);
    };

    initializeChat();
  }, [chapterName, isVoiceSupported]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleVoiceRecognition = () => {
    if (!isVoiceSupported) {
      alert('Voice recognition is not supported in your browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setInputText('');
      // FIX: Set lang to a language that can handle both English and Hindi.
      // 'en-IN' is a good choice for Indian English, which often has Hinglish mixed in.
      // This will ensure the transcription is in English characters.
      recognitionRef.current.lang = 'en-IN';
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSendMessage = async (questionText = null) => {
    const messageText = questionText || inputText.trim();
    if (messageText === '' || isTyping) return;

    const language = detectLanguage(messageText);
    setDetectedLanguage(language);

    const userMessage = {
      id: Date.now(),
      text: messageText,
      isUser: true,
      timestamp: new Date(),
      language: language
    };

    setMessages(prev => [...prev, userMessage]);
    setProcessingQuestion(messageText);
    setInputText('');
    setTranscript('');
    setIsTyping(true);

    try {
      const apiUrl =
        import.meta.env.VITE_API_BASE_URL || 'https://guiderbooksai.onrender.com';
      const response = await fetch(`${apiUrl}/api/ask-chapter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: messageText,
          chapterId: chapterId,
          chapterContent: {
            title: chapterData.title,
            content: chapterData.content || chapterData.description || '',
            id: chapterId
          },
          language: language, // Include detected language
          responseLanguage: language // Request response in same language
        })
      });

      const data = await response.json();

      const botResponse = {
        id: Date.now() + 1,
        text: data.answer || "I couldn't find a specific answer in this chapter. Could you please rephrase your question or try asking about a different aspect?",
        isUser: false,
        timestamp: new Date(),
        language: language
      };

      setMessages(prev => [...prev, botResponse]);

    } catch (error) {
      console.error('Error asking about chapter:', error);

      let errorMessage = "⚠️ **Oops! Something went wrong** ⚠️\n\nI'm having trouble processing your question right now. Please try again in a moment.";

      if (error.status === 429) {
        errorMessage = "🔄 **Rate limit reached** 🔄\n\nI'm getting too many requests right now. Please wait a moment and try again.";
      } else if (error.status === 500) {
        errorMessage = "🛠️ **Technical issue** 🛠️\n\nThere's a technical issue on my end. Please try again in a moment.";
      } else if (error.status === 404) {
        errorMessage = "📚 **Chapter not found** 📚\n\nThe chapter seems to be unavailable. Please check if it's properly loaded.";
      } else if (error.status === 400) {
        errorMessage = `❌ **Invalid request** ❌\n\n${error.message || "Please check your question and try again."}`;
      }

      const errorResponse = {
        id: Date.now() + 2,
        text: errorMessage,
        isUser: false,
        timestamp: new Date(),
        isError: true
      };

      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
      setProcessingQuestion('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestedQuestion = (question) => {
    if (isTyping) return;
    handleSendMessage(question);
  };

  // Enhanced suggested questions with multilingual support
  const suggestedQuestions = [
    "📋 Give me a  summary of this chapter",
    "🎯 What are the main concepts I should focus on?",
    "🔍 Explain the key topics in simple terms",
    "⭐ What are the most important points to remember?",



  ];

  return (
    <div className="min-h-screen theme-bg theme-text font-nunito flex flex-col relative overflow-hidden transition-colors duration-300">

      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-20 left-10 w-40 h-40 ${isDark ? 'bg-gradient-to-r from-purple-500/10 to-blue-500/10' : 'bg-gradient-to-r from-purple-500/5 to-blue-500/5'} rounded-full blur-3xl animate-pulse`}></div>
        <div className={`absolute bottom-20 right-10 w-56 h-56 ${isDark ? 'bg-gradient-to-r from-pink-500/10 to-purple-500/10' : 'bg-gradient-to-r from-pink-500/5 to-purple-500/5'} rounded-full blur-3xl animate-pulse`}></div>
        <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 ${isDark ? 'bg-gradient-to-r from-blue-500/5 to-purple-500/5' : 'bg-gradient-to-r from-blue-500/3 to-purple-500/3'} rounded-full blur-3xl animate-pulse`}></div>
        <div className={`absolute top-32 right-1/4 w-24 h-24 ${isDark ? 'bg-gradient-to-r from-cyan-400/10 to-blue-400/10' : 'bg-gradient-to-r from-cyan-400/5 to-blue-400/5'} rounded-full blur-2xl animate-bounce`}></div>
        <div className={`absolute bottom-40 left-1/3 w-32 h-32 ${isDark ? 'bg-gradient-to-r from-purple-400/10 to-pink-400/10' : 'bg-gradient-to-r from-purple-400/5 to-pink-400/5'} rounded-full blur-2xl animate-bounce delay-1000`}></div>
      </div>

      {/* Header */}
      <div className={`relative ${isDark ? 'bg-gray-900/60 border-purple-500/20' : 'bg-white/60 border-purple-300/20'} backdrop-blur-xl border-b p-4 transition-colors duration-300`}>
        <div className="flex items-center justify-between">
          <button
            onClick={goBackToMenu}
            className="flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-all duration-300 group transform hover:scale-105"
          >
            <div className="p-2 rounded-full bg-purple-500/20 group-hover:bg-purple-500/30 transition-all duration-300">
              <ArrowLeft className="w-5 h-5" />
            </div>
            <span className="font-medium">Back to Menu</span>
          </button>

          <div className="flex items-center space-x-3 min-w-0 flex-1 justify-center">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-pulse">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            {isVoiceSupported && (
              <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full">
                <Mic className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {chapterLoaded && (
              <div className={`flex items-center space-x-2 ${isDark ? 'bg-green-500/20 border-green-400/30' : 'bg-green-100 border-green-300/50'} px-3 py-1 rounded-full border`}>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className={`text-sm font-medium ${isDark ? 'text-green-300' : 'text-green-700'}`}>Active</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chapter Info Banner */}
      <div className={`relative ${isDark ? 'bg-gradient-to-r from-purple-900/40 via-blue-900/40 to-purple-900/40 border-purple-400/20' : 'bg-gradient-to-r from-purple-100/40 via-blue-100/40 to-purple-100/40 border-purple-300/20'} border-b p-4 backdrop-blur-sm transition-colors duration-300`}>
        <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-r from-purple-600/10 to-blue-600/10' : 'bg-gradient-to-r from-purple-200/10 to-blue-200/10'} animate-pulse`}></div>
        <div className="relative text-center">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold theme-text">
              {chapterName}
            </h2>
            <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-transparent rounded-full"></div>
            <div className={`text-sm font-medium px-3 py-1 rounded-full border ${isDark ? 'text-purple-200/90 bg-purple-500/20 border-purple-400/30' : 'text-purple-700 bg-purple-100 border-purple-300/50'}`}>
              🤖 AI-Powered Learning Assistant Ready {isVoiceSupported && '🎤'}
            </div>
            <div className="w-16 h-1 bg-gradient-to-l from-blue-500 to-transparent rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 relative">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className={`flex items-start space-x-3 max-w-[85vw] lg:max-w-4xl ${message.isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                message.isUser
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                  : message.isError
                  ? 'bg-gradient-to-r from-red-500 to-red-600'
                  : 'bg-gradient-to-r from-purple-500 to-pink-500'
              }`}>
                {message.isUser ? (
                  <User className="w-5 h-5 text-white" />
                ) : (
                  <Bot className="w-5 h-5 text-white" />
                )}
              </div>

              {/* Message bubble */}
              <div className="relative group">
                {/* Background for non-user messages */}
                {!message.isUser && (
                  <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-r from-purple-600/10 to-blue-600/10' : 'bg-gradient-to-r from-purple-100/10 to-blue-100/10'} rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300`}></div>
                )}

                <div
                  className={`relative px-6 py-4 rounded-2xl backdrop-blur-sm border transition-all duration-300 ${
                    message.isUser
                      ? 'bg-gradient-to-r from-blue-600/90 to-purple-600/90 text-white rounded-br-md border-blue-400/30'
                      : message.isError
                      ? 'bg-gradient-to-r from-red-900/50 to-red-800/50 text-red-200 rounded-bl-md border-red-400/30'
                      : isDark
                        ? 'bg-gradient-to-r from-gray-800/80 to-gray-700/80 text-white rounded-bl-md border-purple-400/20'
                        : 'bg-gradient-to-r from-white/80 to-gray-50/80 text-gray-900 rounded-bl-md border-purple-300/20'
                  }`}
                >
                  {message.isUser ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                      {message.text}
                    </p>
                  ) : (
                    <div className="text-sm leading-relaxed">
                      <FormattedText text={message.text} />
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/10">
                    <div className="flex items-center space-x-2">
                      <p className="text-xs opacity-60">
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                     
                    </div>
                    
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && <TypingIndicator />}

        {/* Listening Indicator */}
        {isListening && (
          <div className="flex justify-center animate-fade-in">
            <div className="relative">
              <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-r from-red-600/20 to-pink-600/20' : 'bg-gradient-to-r from-red-100 to-pink-100'} rounded-2xl blur-lg animate-pulse`}></div>

              <div className={`relative ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-700 text-white' : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-900'} px-6 py-2 rounded-2xl border border-red-500/30 backdrop-blur-sm`}>
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
                    <Mic className="w-4  h-4 text-white" />
                  </div>

                  <div className="flex space-x-1">
                    <div className="w-3 h-3 bg-gradient-to-r from-red-400 to-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-3 h-3 bg-gradient-to-r from-red-400 to-pink-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-3 h-3 bg-gradient-to-r from-red-400 to-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>

                  <span className={`text-sm font-medium ${isDark ? 'text-red-200' : 'text-red-700'}`}>
                    🎤 Listening... Speak now (English/Hinglish)
                  </span>
                </div>

                {transcript && (
                  <div className={`mt-3 p-2 rounded-lg ${isDark ? 'bg-red-900/30 text-red-200' : 'bg-red-100/30 text-red-800'} border border-red-400/30`}>
                    <p className="text-sm">{transcript}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length <= 1 && !isTyping && !isListening && (
        <div className={`px-4 py-4 border-t ${isDark ? 'border-purple-500/20 bg-gradient-to-r from-gray-900/40 to-purple-900/40' : 'border-purple-300/20 bg-gradient-to-r from-gray-50/40 to-purple-50/40'} backdrop-blur-sm transition-colors duration-300`}>
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-1 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full">
              <Lightbulb className="w-4 h-4 text-white" />
            </div>
            <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Quick Start Questions:</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {suggestedQuestions.slice(0, 9).map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestedQuestion(suggestion)}
                disabled={isTyping || isListening}
                className={`text-left px-4 py-3 text-sm rounded-xl transition-all duration-300 border flex items-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] backdrop-blur-sm group ${
                  isDark
                    ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-purple-200 border-purple-500/30 hover:from-purple-600/30 hover:to-blue-600/30'
                    : 'bg-gradient-to-r from-purple-100/20 to-blue-100/20 text-purple-700 border-purple-300/30 hover:from-purple-200/30 hover:to-blue-200/30'
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <HelpCircle className="w-4 h-4 flex-shrink-0 group-hover:text-purple-300 transition-colors" />
                <span className="truncate group-hover:opacity-80 transition-colors">{suggestion}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      {messages.length > 1 && !isTyping && !isListening && (
        <div className={`px-4 py-3 border-t ${isDark ? 'border-purple-500/20 bg-gradient-to-r from-gray-900/30 to-purple-900/30' : 'border-purple-300/20 bg-gradient-to-r from-gray-50/30 to-purple-50/30'} backdrop-blur-sm transition-colors duration-300`}>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => handleSuggestedQuestion("Can you explain this in simpler terms?")}
              disabled={isTyping || isListening}
              className={`px-4 py-2 text-xs rounded-full transition-all duration-300 border disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 backdrop-blur-sm ${
                isDark
                  ? 'bg-gradient-to-r from-blue-600/30 to-cyan-600/30 text-blue-200 border-blue-400/30 hover:from-blue-600/40 hover:to-cyan-600/40'
                  : 'bg-gradient-to-r from-blue-100/30 to-cyan-100/30 text-blue-700 border-blue-300/30 hover:from-blue-200/40 hover:to-cyan-200/40'
              }`}
            >
              🔍 Simplify
            </button>

          
            <button
              onClick={() => handleSuggestedQuestion("Create a quiz question about this topic")}
              disabled={isTyping || isListening}
              className={`px-4 py-2 text-xs rounded-full transition-all duration-300 border disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 backdrop-blur-sm ${
                isDark
                  ? 'bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-purple-200 border-purple-400/30 hover:from-purple-600/40 hover:to-pink-600/40'
                  : 'bg-gradient-to-r from-purple-100/30 to-pink-100/30 text-purple-700 border-purple-300/30 hover:from-purple-200/40 hover:to-pink-200/40'
              }`}
            >
              🎯 Quiz Me
            </button>
          </div>
        </div>
      )}

      {/* Enhanced Input Area with Voice */}
      <div className={`p-4 border-t ${isDark ? 'border-purple-500/20 bg-gradient-to-r from-gray-900/50 to-purple-900/50' : 'border-purple-300/20 bg-gradient-to-r from-gray-50/50 to-purple-50/50'} backdrop-blur-xl transition-colors duration-300`}>
        <div className="flex items-end items-center space-x-3">
          {/* Voice Input Button */}
          {isVoiceSupported && (
            <VoiceInput
              onTranscript={setInputText}
              isListening={isListening}
              onToggleListening={toggleVoiceRecognition}
              isDark={isDark}
            />
          )}

          <div className="flex-1 relative pt-2">
            <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-r from-purple-600/10 to-blue-600/10' : 'bg-gradient-to-r from-purple-200/10 to-blue-200/10'} rounded-2xl  blur-lg`}></div>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`✨ Ask me anything about "${chapterName}`}
              className={`relative w-full px-5 py-4 rounded-2xl border focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 placeholder-gray-400 resize-none min-h-[60px] max-h-32 text-sm backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 ${
                isDark
                  ? 'bg-gradient-to-r from-gray-800/80 to-gray-700/80 text-white border-purple-400/30'
                  : 'bg-gradient-to-r from-white/80 to-gray-50/80 text-gray-900 border-purple-300/30'
              }`}
              disabled={isTyping || isListening}
              rows={1}
              style={{ height: 'auto' }}
            />

            {/* Language indicator */}
            {inputText && (
              <div className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full ${
                detectLanguage(inputText) === 'hindi'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : detectLanguage(inputText) === 'hinglish'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              }`}>
                {detectLanguage(inputText) === 'hindi' ? '🇮🇳 Hindi' :
                 detectLanguage(inputText) === 'hinglish' ? '🌍 Hinglish' : '🇺🇸 English'}
              </div>
            )}
          </div>

          <button
            onClick={() => handleSendMessage()}
            disabled={isTyping || inputText.trim() === '' || isListening}
            className="relative group"
          >
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 mt-2 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300 opacity-75"></div>

            <div className="relative bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700
                         disabled:from-gray-700 disabled:to-gray-600 text-white p-4 rounded-2xl
                         transition-all duration-300 disabled:cursor-not-allowed flex-shrink-0
                         hover:scale-105 active:scale-95 disabled:hover:scale-100 border border-purple-400/30">
              {isTyping ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </div>
          </button>
        </div>

        <div className="flex items-center justify-between mt-3 pt-2 border-t border-purple-500/10">
          <div className="flex items-center space-x-4">
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <kbd className={`px-2 py-1 rounded text-xs border ${isDark ? 'bg-gray-700/50 border-gray-600/50' : 'bg-gray-200/50 border-gray-300/50'}`}>Enter</kbd> to send
            </p>
           
          </div>
          <div className={`flex items-center space-x-2 text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
           
           
          
            <span>Made by NAND KISHORE</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AskAboutChapter;