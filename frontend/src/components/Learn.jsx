import { ArrowLeft, BookOpen, Brain } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import PdfFlipBook from './PdfFlipBook.jsx';

export default function Learn({ goBackToMenu, chapter }) {
  const { isDark } = useTheme();

  return (
    <div >
     
                  <PdfFlipBook url={chapter.chapter_pdf} />
                </div>
              
  );
}