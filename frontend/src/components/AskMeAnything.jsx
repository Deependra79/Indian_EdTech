import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, MessageCircle, Sparkles, Bot, User, Clock, Mic, MicOff, Loader2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

// Reusing the VoiceInput component
const VoiceInput = ({ onToggleListening, isListening, isDark }) => {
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
      {isListening && (
        <div
          className={`absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl sm:rounded-2xl blur-lg transition-all duration-300`}
          style={{ opacity: 0.3 + animationIntensity * 0.4 }}
        ></div>
      )}
      {!isListening && (
        <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl sm:rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300 opacity-75"></div>
      )}
      <div className={`relative transition-all duration-300 text-white p-3 sm:p-4 rounded-xl sm:rounded-2xl flex-shrink-0 hover:scale-105 active:scale-95 border ${
        isListening
          ? 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-red-400/30 animate-pulse'
          : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 border-green-400/30'
      }`}>
        {isListening ? (
          <div className="flex items-center space-x-1">
            <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
            <div className="flex space-x-1 ml-1 sm:ml-2">
              <div
                className="w-1 h-3 sm:h-4 bg-white rounded-full transition-all duration-100"
                style={{ height: `${12 + animationIntensity * 8}px` }}
              ></div>
              <div
                className="w-1 h-3 sm:h-4 bg-white rounded-full transition-all duration-100"
                style={{ height: `${8 + animationIntensity * 12}px` }}
              ></div>
              <div
                className="w-1 h-3 sm:h-4 bg-white rounded-full transition-all duration-100"
                style={{ height: `${10 + animationIntensity * 10}px` }}
              ></div>
            </div>
          </div>
        ) : (
          <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
      </div>
    </button>
  );
};

// Reusing the Language detector utility
const detectLanguage = (text) => {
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

export default function AskMeAnything({
  goBackToMenu,
  messages,
  inputText,
  setInputText,
  handleSendMessage,
  handleKeyPress,
  isTyping,
  messagesEndRef,
  chapterName,
}) {
  const messagesRef = useRef(null);
  const { isDark } = useTheme();

  // New state for voice functionality
  const [isListening, setIsListening] = useState(false);
  const [isVoiceSupported, setIsVoiceSupported] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState('english');
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages]);

  // Voice recognition logic
  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      const recognition = recognitionRef.current;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Prioritize English transcription

      recognition.onstart = () => {
        console.log('Voice recognition started');
      };

      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        if (finalTranscript) {
          setTranscript('');
          setInputText(finalTranscript);
          const language = detectLanguage(finalTranscript);
          setDetectedLanguage(language);
          // Auto-send the message after a final transcript is detected
          handleSendMessage(finalTranscript);
        } else {
          setTranscript(interimTranscript);
        }
      };

      recognition.onerror = (event) => {
        console.error('Voice recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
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
  }, [isListening, handleSendMessage]);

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
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const localHandleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen theme-bg theme-text font-sans flex flex-col relative overflow-hidden transition-colors duration-300">
      {/* Background Effects */}
      <div className={`absolute inset-0 ${isDark ? 'bg-black' : 'bg-gray-50'}`}></div>
      <div className={`absolute top-0 left-1/4 w-48 h-48 sm:w-96 sm:h-96 ${isDark ? 'bg-purple-500/10' : 'bg-purple-500/5'} rounded-full blur-3xl`}></div>
      <div className={`absolute bottom-0 right-1/4 w-48 h-48 sm:w-96 sm:h-96 ${isDark ? 'bg-blue-500/10' : 'bg-blue-500/5'} rounded-full blur-3xl delay-1000`}></div>

      {/* Header */}
      <div className={`relative z-10 ${isDark ? 'bg-gray-900/80 border-gray-700/50' : 'bg-white/80 border-gray-200/50'} backdrop-blur-xl border-b p-3 sm:p-4 transition-colors duration-300`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 sm:space-x-4 min-w-0 flex-1">
            <button
              onClick={goBackToMenu}
              className={`group p-2 sm:p-3 rounded-xl transition-all duration-300 border flex-shrink-0 ${isDark ? 'hover:bg-gray-700/50 border-gray-700/30 hover:border-gray-600/50' : 'hover:bg-gray-100/50 border-gray-300/30 hover:border-gray-400/50'}`}
            >
              <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${isDark ? 'text-gray-400 group-hover:text-white' : 'text-gray-600 group-hover:text-gray-900'}`} />
            </button>
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
              <div className="p-1.5 sm:p-2 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex-shrink-0">
                <MessageCircle className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-base sm:text-xl bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent font-semibold truncate">
                  Ask Me Anything
                </h1>
               
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            <div className={`hidden sm:flex items-center space-x-2 px-2 sm:px-3 py-1 sm:py-2 ${isDark ? 'bg-green-500/20 border-green-500/30' : 'bg-green-100 border-green-200'} border rounded-full`}>
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className={`text-xs sm:text-sm ${isDark ? 'text-green-300' : 'text-green-700'}`}>AI Ready</span>
            </div>
            <div className="relative">
              <div className="w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 rounded-full flex items-center justify-center border-2 border-white/20">
                <Sparkles className="w-4 h-4 sm:w-6 sm:h-6 text-white animate-pulse" />
              </div>
              <div className={`absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-400 rounded-full border-2 ${isDark ? 'border-gray-900' : 'border-white'} animate-bounce`}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={messagesRef}
        className="relative z-10 flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-6 custom-scrollbar"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#6366f1 transparent'
        }}
      >
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className={`flex items-start space-x-2 sm:space-x-3 max-w-[85vw] sm:max-w-2xl lg:max-w-4xl ${message.isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center border-2 ${
                message.isUser 
                  ? 'bg-gradient-to-br from-blue-500 to-purple-600 border-blue-400/30 bg-gray ' 
                  : isDark 
                    ? 'bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600/30'
                    : 'bg-gradient-to-br from-gray-200 to-gray-300 border-gray-400/30'
              }`}>
                {message.isUser ? (
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                ) : (
                  <Bot className={`w-4 h-4 sm:w-5 sm:h-5 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} />
                )}
              </div>

              {/* Message Bubble */}
              <div className={`relative px-3 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-xl backdrop-blur-sm border ${
                message.isUser
                  ? 'bg-gradient-to-br from-blue-600/90 to-purple-600/90 border-blue-500/30 text-white'
                  : isDark
                    ? 'bg-gray-800/90 border-gray-700/50 text-gray-100'
                    : 'bg-white/90 border-gray-200/50 text-gray-900'
              }`}>
                {/* Message Content */}
                <div className="prose prose-invert max-w-none prose-sm sm:prose-lg">
                  <ReactMarkdown
                    remarkPlugins={[remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={{
                      h1: ({ node, ...props }) => (
                        <h1
                          className="text-lg sm:text-2xl text-purple-300 border-b border-purple-500/30 pb-2 mb-4 mt-4"
                          {...props}
                        />
                      ),
                      h2: ({ node, ...props }) => (
                        <h2
                          className="text-base sm:text-xl text-blue-300 border-b border-blue-500/30 pb-1 mb-3 mt-4"
                          {...props}
                        />
                      ),
                      h3: ({ node, ...props }) => (
                        <h3 className="text-sm sm:text-lg font-medium text-cyan-300 mt-3 mb-2" {...props} />
                      ),
                      p: ({ node, ...props }) => (
                        <p className={`my-2 sm:my-3 leading-relaxed text-sm sm:text-base ${isDark ? 'text-gray-200' : 'text-gray-800'}`} {...props} />
                      ),
                      ul: ({ node, ...props }) => (
                        <ul className="list-none my-2 sm:my-3 space-y-1 sm:space-y-2" {...props} />
                      ),
                      ol: ({ node, ...props }) => (
                        <ol className="list-decimal list-inside my-2 sm:my-3 pl-2 sm:pl-4 space-y-1 sm:space-y-2" {...props} />
                      ),
                      li: ({ node, ...props }) => (
                        <li className={`flex items-start space-x-2 sm:space-x-3 mb-1 sm:mb-2 ml-1 sm:ml-2 text-sm sm:text-base ${isDark ? 'text-gray-200' : 'text-gray-800'}`} {...props}>
                          <span className="text-orange-400 mt-0.5 sm:mt-1 flex-shrink-0">•</span>
                          <div className="flex-1">{props.children}</div>
                        </li>
                      ),
                      code: ({ node, inline, children, ...props }) => (
                        <code
                          className={`${
                            inline 
                              ? `${isDark ? 'bg-gray-700/80 text-green-300' : 'bg-gray-100 text-green-700'} px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs sm:text-sm font-mono` 
                              : `block ${isDark ? 'bg-gray-900/80 text-green-300 border-gray-700/50' : 'bg-gray-100 text-green-700 border-gray-300/50'} p-2 sm:p-4 rounded-lg my-2 sm:my-3 font-mono text-xs sm:text-sm border`
                          }`}
                          {...props}
                        >
                          {children}
                        </code>
                      ),
                      strong: ({ node, ...props }) => (
                        <strong className={`${isDark ? 'text-pink-200 bg-purple-800/40' : 'text-pink-700 bg-purple-100'} px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md text-sm sm:text-base`} {...props} />
                      ),
                    }}
                  >
                    {message.text}
                  </ReactMarkdown>
                </div>

                {/* Timestamp */}
                <div className={`flex items-center justify-end mt-2 sm:mt-3 pt-1 sm:pt-2 border-t ${
                  message.isUser ? 'border-white/10' : isDark ? 'border-gray-700/50' : 'border-gray-300/50'
                }`}>
                  <div className="flex items-center space-x-1 text-xs opacity-70">
                    <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span className="text-xs">
                      {message.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                {/* Message Tail */}
                <div className={`absolute top-3 sm:top-4 w-2 h-2 sm:w-3 sm:h-3 transform rotate-45 ${
                  message.isUser 
                    ? 'right-0 translate-x-1/2 bg-gradient-to-br from-blue-600 to-purple-600' 
                    : isDark ? 'left-0 -translate-x-1/2 bg-gray-800' : 'left-0 -translate-x-1/2 bg-white'
                }`}></div>
              </div>
            </div>
          </div>
        ))}
        {/* Listening Indicator */}
        {isListening && (
          <div className="flex justify-center animate-fadeIn">
            <div className="relative">
              <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-r from-red-600/20 to-pink-600/20' : 'bg-gradient-to-r from-red-100 to-pink-100'} rounded-xl sm:rounded-2xl blur-lg animate-pulse`}></div>
              
              <div className={`relative ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-700 text-white' : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-900'} px-3 sm:px-6 py-2 rounded-xl sm:rounded-2xl border border-red-500/30 backdrop-blur-sm`}>
                <div className="flex items-center space-x-2 sm:space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
                    <Mic className="w-4 h-4 text-white" />
                  </div>
                  
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gradient-to-r from-red-400 to-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gradient-to-r from-red-400 to-pink-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gradient-to-r from-red-400 to-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  
                  <span className={`text-xs sm:text-sm font-medium ${isDark ? 'text-red-200' : 'text-red-700'}`}>
                    🎤 Listening...
                  </span>
                </div>
                
                {transcript && (
                  <div className={`mt-2 sm:mt-3 p-2 rounded-md sm:rounded-lg ${isDark ? 'bg-red-900/30 text-red-200' : 'bg-red-100/30 text-red-800'} border border-red-400/30`}>
                    <p className="text-xs sm:text-sm">{transcript}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start animate-fadeIn">
            <div className="flex items-start space-x-2 sm:space-x-3 max-w-[85vw] sm:max-w-2xl lg:max-w-4xl">
              <div className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center border-2 ${isDark ? 'bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600/30' : 'bg-gradient-to-br from-gray-200 to-gray-300 border-gray-400/30'}`}>
                <Bot className={`w-4 h-4 sm:w-5 sm:h-5 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} />
              </div>
              <div className={`${isDark ? 'bg-gray-800/90 border-gray-700/50' : 'bg-white/90 border-gray-200/50'} px-3 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl backdrop-blur-sm border`}>
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                  <span className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>AI is thinking...</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className={`relative z-10 backdrop-blur-xl border-t p-3 sm:p-6 ${isDark ? 'border-gray-700/50' : 'border-gray-200/50'} transition-colors duration-300`}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-2 sm:space-x-4">
            {isVoiceSupported && (
              <VoiceInput 
                onToggleListening={toggleVoiceRecognition}
                isListening={isListening}
                isDark={isDark}
              />
            )}
            
            <div className="flex-1 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl sm:rounded-2xl blur-xl"></div>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={localHandleKeyPress}
                placeholder="ask about any topic..."
                className={`relative w-full backdrop-blur-sm px-3 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl border focus:border-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all duration-300 placeholder-gray-400 text-sm sm:text-base ${
                  isDark 
                    ? 'bg-gray-800/90 border-gray-700/50 text-white' 
                    : 'bg-white/90 border-gray-300/50 text-gray-900'
                }`}
                disabled={isTyping || isListening}
              />
              {inputText && (
                <div className={`absolute top-2 right-2 sm:right-3 text-xs px-2 py-1 rounded-full ${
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
              onClick={handleSendMessage}
              disabled={inputText.trim() === '' || isTyping || isListening}
              className="relative group p-3 sm:p-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl sm:rounded-2xl hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-purple-500/25 flex-shrink-0"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-blue-400 rounded-xl sm:rounded-2xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
              {isTyping ? (
                <Loader2 className="w-4 h-4 sm:w-6 sm:h-6 text-white animate-spin" />
              ) : (
                <Send className="relative w-4 h-4 sm:w-6 sm:h-6 text-white" />
              )}
            </button>
          </div>
          
          <div className="flex items-center justify-between mt-2 sm:mt-3 px-1">
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
              Press Enter to send • Made by NAND KISHORE
            </p>
            <div className={`flex items-center space-x-1 text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
              <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse"></div>
              <span>Connected</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #6366f1, #8b5cf6);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #4f46e5, #7c3aed);
        }
      `}</style>
    </div>
  );
}