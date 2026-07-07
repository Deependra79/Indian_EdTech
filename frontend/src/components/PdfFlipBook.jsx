import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';

// Setup pdfjs worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

// Constants
const PAGE_TURN_SOUND_URL = 'https://s3.amazonaws.com/html5-book/pageturn.mp3';
const ASPECT_RATIO = 0.81; // Standard A4-like aspect ratio (Height / Width)

// --- BookPage Component ---
const BookPage = React.forwardRef(({ pageNumber, pageWidth, pageHeight }, ref) => {
    return (
        <div 
            className="flex flex-col justify-center items-center h-full w-full overflow-hidden"
            ref={ref}
            style={{ 
                width: '100%', 
                height: '100%',
                backgroundColor: 'transparent',
                padding: '0',
                margin: '0',
            }}
        >
            <div 
                style={{ 
                    width: '100%', 
                    height: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                }}
            >
                <Page
                    pageNumber={pageNumber}
                    width={pageWidth} 
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    key={`page-${pageNumber}`}
                    loading={<div className="text-center text-xs text-gray-400">Loading...</div>}
                    className="pdf-page shadow-xl bg-white rounded-sm" 
                />
            </div>
        </div>
    );
});

// --- Main Component ---
export default function PdfFlipBook({ 
    url = 'https://res.cloudinary.com/dltrdbfbf/image/upload/v1762437189/01-compressed_a5avqh.pdf' 
}) {
    const [numPages, setNumPages] = useState(null);
    const [pageWidth, setPageWidth] = useState(500); 
    const [pageHeight, setPageHeight] = useState(707);
    const [loadError, setLoadError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [currentPageIndex, setCurrentPageIndex] = useState(0);
    const [isMobile, setIsMobile] = useState(false);
    const flipBookRef = useRef(null);
    const audioRef = useRef(new Audio(PAGE_TURN_SOUND_URL));
    
    // **FIXED:** Derived width based on single page size and mobile state
    const bookContainerWidth = isMobile ? pageWidth : pageWidth * 2;
    const bookContainerHeight = pageHeight;

    const playPageTurnSound = useCallback(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(() => {});
        }
    }, []);

    const fileUrl = useMemo(() => {
        setNumPages(null);
        setLoadError(null);
        return url || null;
    }, [url]);

    // **FIXED Dimension Calculation Logic**
    useEffect(() => {
        const updateDimensions = () => {
            const viewportW = window.innerWidth;
            const viewportH = window.innerHeight;
            
            const HEADER_HEIGHT = 56;
            const FOOTER_HEIGHT = 70; 
            
            const isMobileView = viewportW < 768;
            setIsMobile(isMobileView);
            
            // Available space for the book, minus padding/control bars
            // Added more margin to prevent page from touching screen edges
            const horizontalMargin = 30; // 15px each side
            const verticalMargin = 30; // 15px top/bottom
            
            const availableHeight = viewportH - HEADER_HEIGHT - FOOTER_HEIGHT - verticalMargin; 
            const availableWidth = viewportW - horizontalMargin; 
            
            let finalPageWidth, finalPageHeight;

            if (isMobileView) {
                // **Mobile Fix:** Page takes up the full available width
                finalPageWidth = availableWidth;
                finalPageHeight = finalPageWidth / ASPECT_RATIO;
                
                // Adjust if height exceeds available space
                if (finalPageHeight > availableHeight) {
                    finalPageHeight = availableHeight;
                    finalPageWidth = finalPageHeight * ASPECT_RATIO;
                }
            } else {
                // Desktop: two-page spread
                const maxSpreadWidth = availableWidth;
                finalPageWidth = maxSpreadWidth / 2;
                finalPageHeight = finalPageWidth / ASPECT_RATIO;

                // Adjust if height exceeds available space
                if (finalPageHeight > availableHeight) {
                    finalPageHeight = availableHeight;
                    finalPageWidth = finalPageHeight * ASPECT_RATIO;
                }
            }
            
            // Apply minimums and ensure integers
            setPageWidth(Math.max(250, Math.floor(finalPageWidth)));
            setPageHeight(Math.max(180, Math.floor(finalPageHeight)));
        };

        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    const onDocumentLoadSuccess = useCallback(({ numPages: n }) => {
        setNumPages(n);
        setLoadError(null);
        setCurrentPage(1);
        setCurrentPageIndex(0);
    }, []);

    const onDocumentLoadError = useCallback((error) => {
        console.error('Error loading PDF:', error);
        setLoadError(`Failed to load PDF. Status: ${error.status || 'Unknown'}`);
        setNumPages(null);
    }, []);

    const onPage = useCallback((e) => {
        const pageIndex = e.data; 
        setCurrentPageIndex(pageIndex);
        setCurrentPage(pageIndex + 1);
        if (numPages) {
            playPageTurnSound();
        }
    }, [numPages, playPageTurnSound]);

    const pages = useMemo(() => {
        if (!numPages) return [];
        return Array.from({ length: numPages }, (_, i) => i + 1);
    }, [numPages]);

    const handlePrev = useCallback(() => {
        if (!flipBookRef.current) return;
        flipBookRef.current.pageFlip().flipPrev();
    }, []); 

    const handleNext = useCallback(() => {
        if (!flipBookRef.current) return;
        flipBookRef.current.pageFlip().flipNext();
    }, []);

    const handlePrint = useCallback(() => {
        if (!fileUrl) return;
        window.open(fileUrl, '_blank');
    }, [fileUrl]);

    // Navigation Status & Logic
    const isFirstPage = currentPageIndex === 0;
    // Last possible flip index: numPages - 1 for single-page, numPages - 2 for two-page spread
    const isLastFlip = numPages ? (isMobile ? currentPageIndex >= numPages - 1 : currentPageIndex >= numPages - 2) : false;
    
    const visibleLeftPage = currentPage; 
    const visibleRightPage = !isMobile && currentPage < numPages ? currentPage + 1 : null;
    const pageStatusText = numPages 
        ? visibleRightPage 
            ? `Pages ${visibleLeftPage}–${visibleRightPage} of ${numPages}` 
            : `Page ${visibleLeftPage} of ${numPages}`
        : 'Loading...';

    // --- Render Logic ---
    if (!url || loadError) {
        return (
            <div className="w-screen h-screen flex items-center justify-center bg-gray-900 p-4">
                <div className="text-center text-white p-8 max-w-md rounded-xl" style={{ backgroundColor: loadError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.1)', border: loadError ? '1px solid #ef4444' : 'none' }}>
                    <div className="text-5xl mb-4">{loadError ? '⚠️' : '📖'}</div>
                    <p className="text-lg font-semibold">{loadError ? 'Error Loading PDF' : 'Please provide a PDF URL'}</p>
                    {loadError && <p className="text-red-300 text-sm mt-2">{loadError}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className="w-screen h-screen overflow-hidden bg-blue-400/70 flex flex-col">
            
            {/* --- Header/Controls Bar --- */}
            <div className="flex items-center justify-between px-4 md:px-6 py-3 bg-black/50 backdrop-blur-md border-b border-white/10 z-20" style={{ height: '56px' }}>
                <div className="flex items-center gap-2 md:gap-3">
                    <div className="text-2xl md:text-3xl text-white">📖</div>
                    <div>
                        <h1 className="text-white font-bold text-sm md:text-base">Animated FlipBook</h1>
                        <p className="text-gray-400 text-xs">{pageStatusText}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={handlePrint}
                        className="text-white hover:bg-white/10 p-2 rounded-lg transition"
                        title="Print/Open PDF"
                    >
                        <Printer size={20} />
                    </button>
                </div>
            </div>

            {/* --- Main Content Area (FlipBook) --- */}
            <div className="flex-1 flex justify-center items-center overflow-hidden relative">
                
                {/* Desktop/Large Screen Navigation Buttons (Overlay) */}
                {numPages && !isMobile && (
                    <>
                        <button 
                            onClick={handlePrev}
                            disabled={isFirstPage}
                            className={`absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 hover:bg-black/60 text-white rounded-full transition-all duration-300 z-10 ${isFirstPage ? 'opacity-30 cursor-not-allowed' : 'opacity-100 hover:scale-110'}`}
                            title="Previous Page"
                        >
                            <ChevronLeft size={32} />
                        </button>
                        <button 
                            onClick={handleNext}
                            disabled={isLastFlip}
                            className={`absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 hover:bg-black/60 text-white rounded-full transition-all duration-300 z-10 ${isLastFlip ? 'opacity-30 cursor-not-allowed' : 'opacity-100 hover:scale-110'}`}
                            title="Next Page"
                        >
                            <ChevronRight size={32} />
                        </button>
                    </>
                )}

                {/* Document Container */}
                <div className="flex justify-center items-center w-full h-full p-2">
                    <Document
                        file={fileUrl}
                        onLoadSuccess={onDocumentLoadSuccess}
                        onLoadError={onDocumentLoadError}
                        loading={<div className="text-center font-bold text-blue-400 text-lg">Preparing document...</div>}
                        className="flex justify-center items-center"
                    >
                        {numPages && (
                            <div 
                                className="flex justify-center items-center" 
                                style={{ width: bookContainerWidth, height: bookContainerHeight }}
                            >
                                <HTMLFlipBook
                                    width={pageWidth} 
                                    height={pageHeight}
                                    showCover={false}
                                    className="drop-shadow-2xl"
                                    // **FIXED:** Use 'fixed' size for mobile (single page), 'stretch' for desktop (two-page)
                                    size={isMobile ? "fixed" : "stretch"} 
                                    key={`${pageWidth}-${pageHeight}-${isMobile}`} 
                                    onFlip={onPage}
                                    ref={flipBookRef}
                                    flippingTime={800} 
                                    startPage={0}
                                    disableFlipByClick={!isMobile}
                                    drawShadow={true}
                                    maxShadowOpacity={0.5}
                                    // **FIXED:** No need for usePortrait, size="fixed" and dimension logic handles it
                                    style={{ margin: '0 auto', transition: 'width 0.3s, height 0.3s' }}
                                >
                                    {pages.map((p) => (
                                        <BookPage 
                                            key={p}
                                            pageNumber={p}
                                            pageWidth={pageWidth}
                                            pageHeight={pageHeight}
                                        />
                                    ))}
                                </HTMLFlipBook>
                            </div>
                        )}
                    </Document>
                </div>
            </div>

            {/* --- Footer/Fixed Controls (Mobile) --- */}
            <div className="flex items-center justify-center gap-4 px-6 py-3 bg-black/40 backdrop-blur-md border-t border-white/10 z-20" style={{ height: '70px' }}>
                
                {/* Navigation Buttons for Mobile */}
                {isMobile && numPages && (
                    <div className="flex items-center justify-between w-full max-w-sm">
                        <button 
                            onClick={handlePrev}
                            disabled={isFirstPage}
                            className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:opacity-50 text-white rounded-full transition"
                            title="Previous Page"
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <div className="text-white font-semibold text-xs whitespace-nowrap">
                            {pageStatusText}
                        </div>
                        <button 
                            onClick={handleNext}
                            disabled={isLastFlip}
                            className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:opacity-50 text-white rounded-full transition"
                            title="Next Page"
                        >
                            <ChevronRight size={24} />
                        </button>
                    </div>
                )}
                
                {/* Status for Desktop */}
                {!isMobile && numPages && (
                    <div className="text-white font-semibold text-sm md:text-base whitespace-nowrap">
                        {pageStatusText}
                    </div>
                )}
            </div>
        </div>
    );
}