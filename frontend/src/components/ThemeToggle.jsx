import React from 'react';
import { Sun, Moon, Sparkles } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle = ({ className = '' }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`
        group relative overflow-hidden
        w-14 h-14 sm:w-16 sm:h-16 rounded-2xl
        bg-white/[0.05] backdrop-blur-xl border border-white/[0.08]
        hover:bg-white/[0.1] hover:border-white/[0.15]
        transition-all duration-500 ease-out
        transform hover:scale-105 active:scale-95
        shadow-xl hover:shadow-2xl
        ${isDark ? 'hover:shadow-purple-500/20' : 'hover:shadow-amber-500/20'}
        ${className}
      `}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {/* Background gradient on hover */}
      <div
        className={`
          absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
          transition-opacity duration-500
          ${isDark
            ? 'bg-gradient-to-br from-amber-500/10 to-orange-500/10'
            : 'bg-gradient-to-br from-indigo-500/10 to-purple-500/10'
          }
        `}
      />

      {/* Spinning ring animation */}
      <div
        className={`
          absolute inset-1 rounded-xl border-2 border-dashed
          opacity-0 group-hover:opacity-30 transition-opacity duration-500
          ${isDark ? 'border-amber-400' : 'border-purple-400'}
        `}
        style={{
          animation: 'spin 10s linear infinite'
        }}
      />

      {/* Icon container */}
      <div className="relative w-full h-full flex items-center justify-center">
        {/* Sun icon - visible in dark mode (click to switch to light) */}
        <div
          className={`
            absolute transition-all duration-500 ease-out
            ${isDark
              ? 'opacity-100 scale-100 rotate-0'
              : 'opacity-0 scale-50 rotate-180'
            }
          `}
        >
          <div className="relative">
            <Sun className="w-6 h-6 sm:w-7 sm:h-7 text-amber-400 drop-shadow-lg" />
            {/* Sun glow */}
            <div className="absolute inset-0 w-6 h-6 sm:w-7 sm:h-7 bg-amber-400/30 rounded-full blur-lg" />
          </div>
        </div>

        {/* Moon icon - visible in light mode (click to switch to dark) */}
        <div
          className={`
            absolute transition-all duration-500 ease-out
            ${!isDark
              ? 'opacity-100 scale-100 rotate-0'
              : 'opacity-0 scale-50 -rotate-180'
            }
          `}
        >
          <div className="relative">
            <Moon className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-400 drop-shadow-lg" />
            {/* Moon glow */}
            <div className="absolute inset-0 w-6 h-6 sm:w-7 sm:h-7 bg-indigo-400/30 rounded-full blur-lg" />
          </div>
        </div>

        {/* Sparkle decorations */}
        <Sparkles
          className={`
            absolute top-2 right-2 w-2 h-2 sm:w-3 sm:h-3
            transition-all duration-500
            ${isDark ? 'text-amber-300 opacity-60' : 'text-purple-300 opacity-60'}
          `}
        />
      </div>

      {/* Ripple effect on click */}
      <div
        className={`
          absolute inset-0 rounded-2xl
          opacity-0 group-active:opacity-100
          transition-opacity duration-150
          ${isDark
            ? 'bg-gradient-to-br from-amber-400/20 to-orange-400/20'
            : 'bg-gradient-to-br from-indigo-400/20 to-purple-400/20'
          }
        `}
      />
    </button>
  );
};

export default ThemeToggle;