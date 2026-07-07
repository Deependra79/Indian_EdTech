import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, X, RotateCcw, Send, Loader2, Crop, Check, Upload } from 'lucide-react';

const CameraScannerAI = ({ goBackToMenu }) => {
  const [currentStream, setCurrentStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [croppedImage, setCroppedImage] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [loading, setLoading] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [error, setError] = useState('');
  const [cropArea, setCropArea] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragType, setDragType] = useState(''); // 'create', 'move', or 'resize'
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showUpload, setShowUpload] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const cropCanvasRef = useRef(null);
  const imageRef = useRef(null);
  const fileInputRef = useRef(null);

  // Open camera after getting permission
  const startCamera = async () => {
    try {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });

      videoRef.current.srcObject = stream;
      setCurrentStream(stream);
      setError('');
    } catch (err) {
      console.error('Camera access error:', err);
      setError('Unable to access camera. Please allow camera permission.');
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (currentStream) {
      currentStream.getTracks().forEach(track => track.stop());
      setCurrentStream(null);
    }
  };

  // Handle component cleanup - stop camera when going back
  const handleGoBack = () => {
    stopCamera();
    goBackToMenu();
  };

  // Capture image
  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = canvas.toDataURL('image/png');
    setCapturedImage(imageData);
    setShowCropper(true);
    setShowUpload(false);
    stopCamera();
  };

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target.result);
        setShowCropper(true);
        setShowUpload(false);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
    event.target.value = '';
  };

  // Initialize crop area when image loads
  const initializeCropArea = () => {
    if (imageRef.current) {
      const rect = imageRef.current.getBoundingClientRect();
      const padding = Math.min(rect.width, rect.height) * 0.05; // Smaller padding
      setCropArea({
        x: padding,
        y: padding,
        width: rect.width - (padding * 2),
        height: rect.height - (padding * 2)
      });
    }
  };

  // Get cursor position relative to image
  const getCursorPosition = (e) => {
    if (!imageRef.current) return { x: 0, y: 0 };
    
    const rect = imageRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    return {
      x: Math.max(0, Math.min(clientX - rect.left, rect.width)),
      y: Math.max(0, Math.min(clientY - rect.top, rect.height))
    };
  };

  // Determine what action to take based on cursor position
  const getActionType = (cursorPos) => {
    const { x, y } = cursorPos;
    const { x: cropX, y: cropY, width: cropW, height: cropH } = cropArea;
    
    if (cropW === 0 || cropH === 0) return 'create';
    
    const handleSize = 20; // Larger handle size for better touch interaction
    const borderThickness = 15; // Thicker border for easier interaction
    
    // Check if clicking on corner handles (resize)
    const corners = [
      { x: cropX, y: cropY }, // top-left
      { x: cropX + cropW, y: cropY }, // top-right
      { x: cropX, y: cropY + cropH }, // bottom-left
      { x: cropX + cropW, y: cropY + cropH } // bottom-right
    ];
    
    for (const corner of corners) {
      if (Math.abs(x - corner.x) <= handleSize && Math.abs(y - corner.y) <= handleSize) {
        return 'resize';
      }
    }
    
    // Check if clicking inside crop area (move)
    if (
      x >= cropX + borderThickness && 
      x <= cropX + cropW - borderThickness && 
      y >= cropY + borderThickness && 
      y <= cropY + cropH - borderThickness
    ) {
      return 'move';
    }
    
    // Check if clicking on crop border/edges (resize)
    if (
      x >= cropX - borderThickness && 
      x <= cropX + cropW + borderThickness && 
      y >= cropY - borderThickness && 
      y <= cropY + cropH + borderThickness
    ) {
      return 'resize';
    }
    
    // Otherwise, create new crop area
    return 'create';
  };

  // Handle mouse/touch down for dragging
  const handleStartDrag = (e) => {
    e.preventDefault();
    if (!imageRef.current) return;
    
    const cursorPos = getCursorPosition(e);
    const actionType = cropArea.width > 0 ? getActionType(cursorPos) : 'create';
    
    setIsDragging(true);
    setDragType(actionType);
    setDragStart(cursorPos);
    
    if (actionType === 'create') {
      setCropArea({ x: cursorPos.x, y: cursorPos.y, width: 0, height: 0 });
    }
  };

  // Handle mouse/touch move for resizing/moving crop area
  const handleDragMove = useCallback((e) => {
    if (!isDragging || !imageRef.current) return;
    e.preventDefault();
    
    const cursorPos = getCursorPosition(e);
    const rect = imageRef.current.getBoundingClientRect();
    
    if (dragType === 'create') {
      const width = Math.abs(cursorPos.x - dragStart.x);
      const height = Math.abs(cursorPos.y - dragStart.y);
      const x = Math.min(cursorPos.x, dragStart.x);
      const y = Math.min(cursorPos.y, dragStart.y);
      
      setCropArea({
        x: Math.max(0, x),
        y: Math.max(0, y),
        width: Math.min(width, rect.width - Math.max(0, x)),
        height: Math.min(height, rect.height - Math.max(0, y))
      });
    } else if (dragType === 'move') {
      const deltaX = cursorPos.x - dragStart.x;
      const deltaY = cursorPos.y - dragStart.y;
      
      const newX = Math.max(0, Math.min(cropArea.x + deltaX, rect.width - cropArea.width));
      const newY = Math.max(0, Math.min(cropArea.y + deltaY, rect.height - cropArea.height));
      
      setCropArea(prev => ({
        ...prev,
        x: newX,
        y: newY
      }));
      
      setDragStart(cursorPos);
    } else if (dragType === 'resize') {
      const deltaX = cursorPos.x - dragStart.x;
      const deltaY = cursorPos.y - dragStart.y;
      
      const { x: cropX, y: cropY, width: cropW, height: cropH } = cropArea;
      const { x: startX, y: startY } = dragStart;
      
      let newX = cropX;
      let newY = cropY;
      let newWidth = cropW;
      let newHeight = cropH;
      
      // Determine which edge/corner is being dragged
      const isLeftEdge = Math.abs(startX - cropX) < Math.abs(startX - (cropX + cropW));
      const isTopEdge = Math.abs(startY - cropY) < Math.abs(startY - (cropY + cropH));
      
      if (isLeftEdge) {
        // Dragging left edge
        const maxDelta = cropX; // Can't go beyond left boundary
        const minDelta = -(cropW - 50); // Maintain minimum width
        const clampedDelta = Math.max(Math.min(deltaX, maxDelta), minDelta);
        newX = cropX + clampedDelta;
        newWidth = cropW - clampedDelta;
      } else {
        // Dragging right edge
        const maxWidth = rect.width - cropX;
        newWidth = Math.max(50, Math.min(cropW + deltaX, maxWidth));
      }
      
      if (isTopEdge) {
        // Dragging top edge
        const maxDelta = cropY; // Can't go beyond top boundary
        const minDelta = -(cropH - 50); // Maintain minimum height
        const clampedDelta = Math.max(Math.min(deltaY, maxDelta), minDelta);
        newY = cropY + clampedDelta;
        newHeight = cropH - clampedDelta;
      } else {
        // Dragging bottom edge
        const maxHeight = rect.height - cropY;
        newHeight = Math.max(50, Math.min(cropH + deltaY, maxHeight));
      }
      
      setCropArea({
        x: newX,
        y: newY,
        width: newWidth,
        height: newHeight
      });
      
      setDragStart(cursorPos);
    }
  }, [isDragging, dragStart, dragType, cropArea]);

  // Handle mouse/touch up
  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDragType('');
  }, []);

  // Get cursor style based on position
  const getCursorStyle = (cursorPos) => {
    if (!cropArea.width) return 'crosshair';
    
    const actionType = getActionType(cursorPos);
    switch (actionType) {
      case 'move': return 'move';
      case 'resize': return 'nw-resize';
      default: return 'crosshair';
    }
  };

  // Crop the image
  const cropImage = () => {
    if (!capturedImage || !imageRef.current) return;
    
    const canvas = cropCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      const rect = imageRef.current.getBoundingClientRect();
      const scaleX = img.naturalWidth / rect.width;
      const scaleY = img.naturalHeight / rect.height;
      
      const cropX = cropArea.x * scaleX;
      const cropY = cropArea.y * scaleY;
      const cropWidth = cropArea.width * scaleX;
      const cropHeight = cropArea.height * scaleY;
      
      canvas.width = cropWidth;
      canvas.height = cropHeight;
      
      ctx.drawImage(
        img,
        cropX, cropY, cropWidth, cropHeight,
        0, 0, cropWidth, cropHeight
      );
      
      const croppedImageData = canvas.toDataURL('image/png');
      setCroppedImage(croppedImageData);
      setShowCropper(false);
    };
    
    img.src = capturedImage;
  };

  // Retake image
  const retakeImage = () => {
    setCapturedImage(null);
    setCroppedImage(null);
    setShowCropper(false);
    setShowUpload(false);
    setResponseText('');
    startCamera();
  };

  // Send image to backend
  const sendToBackend = async () => {
    const imageToSend = croppedImage || capturedImage;
    if (!imageToSend) return;
    
    setLoading(true);
    setResponseText('');
    setError('');

    try {
      const formData = new FormData();
      const blob = await fetch(imageToSend).then(res => res.blob());
      formData.append('image', blob, 'scan.png');

      const apiUrl =
        import.meta.env.VITE_API_BASE_URL || 'https://guiderbooksai.onrender.com';
      const response = await fetch(`${apiUrl}/api/scan-question`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      if (response.ok) {
        setResponseText(data);
      } else {
        setError(data.error || 'Error processing image.');
      }
    } catch (err) {
      console.error(err);
      setError('Error processing image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Format text for better display
  const formatText = (text) => {
    if (!text) return '';
    
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n/g, '<br>');
  };

  // Auto start camera on mount
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  // Add event listeners for cropping (mouse and touch)
  useEffect(() => {
    if (showCropper && isDragging) {
      document.addEventListener('mousemove', handleDragMove);
      document.addEventListener('mouseup', handleDragEnd);
      document.addEventListener('touchmove', handleDragMove, { passive: false });
      document.addEventListener('touchend', handleDragEnd);
      
      return () => {
        document.removeEventListener('mousemove', handleDragMove);
        document.removeEventListener('mouseup', handleDragEnd);
        document.removeEventListener('touchmove', handleDragMove);
        document.removeEventListener('touchend', handleDragEnd);
      };
    }
  }, [showCropper, isDragging, handleDragMove, handleDragEnd]);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <div className="sticky top-2 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex justify-between items-center p-4">
          <button 
            onClick={handleGoBack} 
            className="flex items-center px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl transition-all duration-300 hover:scale-105"
          >
            <X className="mr-2" size={20} /> Back
          </button>
         <h1 className="text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
  📷 Scan Question
</h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <p className="text-red-700">{error}</p>
            <button 
              onClick={() => setError('')}
              className="text-red-500 text-sm mt-2 hover:text-red-700 transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Camera View or Upload Options */}
        {!capturedImage && (
          <>
            {showUpload ? (
              <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 text-center shadow-lg">
                <div className="mb-8">
                  <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <Upload className="text-white" size={48} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Upload Image</h3>
                  <p className="text-gray-600">Choose an image from your device</p>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-4 px-8 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg mb-4"
                >
                  Choose Image
                </button>
                
                <button
                  onClick={() => setShowUpload(false)}
                  className="text-gray-500 hover:text-gray-800 transition-colors"
                >
                  Use Camera Instead
                </button>
              </div>
            ) : (
              <div className="relative">
                {/* Large Camera Preview */}
                <div className="bg-gray-900 border border-gray-300 rounded-3xl overflow-hidden shadow-xl">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-96 sm:h-[500px] object-cover"
                  />
                  
                  {/* Viewfinder overlay */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-8 border-2 border-white/50 border-dashed rounded-2xl flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="w-12 h-12 text-white/70 mx-auto mb-2" />
                        <p className="text-white/80 text-sm">Position question in frame</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons Below Camera */}
                <div className="mt-6 flex justify-center items-center gap-6">
                  {/* Upload Button */}
                  <button
                    onClick={() => setShowUpload(true)}
                    className="group bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 p-6 rounded-full shadow-xl transition-all duration-300 transform hover:scale-110"
                  >
                    <Upload className="text-white group-hover:rotate-20 transition-transform duration-300" size={42} />
                  </button>

                  {/* Camera Button (larger, primary action) */}
                  <button
                    onClick={captureImage}
                    className="group bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 p-8 rounded-full shadow-xl transition-all duration-300 transform hover:scale-110 relative"
                  >
                    <Camera className="text-white group-hover:scale-110 transition-transform duration-300" size={32} />
                    <div className="absolute inset-0 rounded-full bg-white/20 scale-0 group-hover:scale-100 transition-transform duration-300"></div>
                  </button>
                </div>

                {/* Helpful text */}
                <div className="text-center mt-4">
                  <p className="text-gray-500 text-sm">Tap the camera to capture • Tap upload to choose from gallery</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Cropping Interface */}
        {showCropper && capturedImage && (
          <div className="bg-white border  border-gray-200 rounded-xl shadow-lg overflow-hidden">
            <div className=" border-b p-3 border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
              <h3 className="font-bold  text-xl text-gray-900 flex items-center">
                <Crop className="mr-4 text-blue-600" size={24} />
                Crop your image
              </h3>
              
            </div>
            
            <div className="relative p-6 select-none touch-none">
              <img
                ref={imageRef}
                src={capturedImage}
                alt="Captured"
                className="w-full rounded-2xl select-none touch-none shadow-lg block"
                style={{ 
                  cursor: isDragging ? 'grabbing' : 'crosshair',
                  touchAction: 'none',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
                  MozUserSelect: 'none'
                }}
                onLoad={initializeCropArea}
                onMouseDown={handleStartDrag}
                onTouchStart={handleStartDrag}
                onDragStart={(e) => e.preventDefault()}
                draggable={false}
              />
              
              {/* Crop Area Overlay */}
              {cropArea.width > 10 && cropArea.height > 10 && (
                <div 
                  className="absolute"
                  style={{
                    left: '24px',
                    top: '24px',
                    right: '24px',
                    bottom: '24px',
                    pointerEvents: 'none'
                  }}
                >
                  {/* Dark overlay for non-selected areas */}
                  <div 
                    className="absolute inset-0 bg-black bg-opacity-60 pointer-events-none rounded-2xl"
                    style={{
                      clipPath: `polygon(
                        0% 0%, 
                        0% 100%, 
                        ${cropArea.x}px 100%, 
                        ${cropArea.x}px ${cropArea.y}px, 
                        ${cropArea.x + cropArea.width}px ${cropArea.y}px, 
                        ${cropArea.x + cropArea.width}px ${cropArea.y + cropArea.height}px, 
                        ${cropArea.x}px ${cropArea.y + cropArea.height}px, 
                        ${cropArea.x}px 100%, 
                        100% 100%, 
                        100% 0%
                      )`
                    }}
                  />
                  
                  {/* Crop selection border and handles */}
                  <div
                    className="absolute border-3 border-blue-400 shadow-lg"
                    style={{
                      left: `${cropArea.x}px`,
                      top: `${cropArea.y}px`,
                      width: `${cropArea.width}px`,
                      height: `${cropArea.height}px`,
                      borderRadius: '12px',
                      boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
                      pointerEvents: 'none'
                    }}
                  >
                    {/* Corner handles - now with pointer events */}
                    <div 
                      className="absolute -top-3 -left-3 w-6 h-6 bg-blue-500 rounded-full border-3 border-white shadow-lg cursor-nw-resize"
                      style={{ pointerEvents: 'auto' }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const rect = imageRef.current.getBoundingClientRect();
                        const x = cropArea.x + rect.left + 24;
                        const y = cropArea.y + rect.top + 24;
                        setDragStart({ x: cropArea.x, y: cropArea.y });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        const rect = imageRef.current.getBoundingClientRect();
                        const x = cropArea.x + rect.left + 24;
                        const y = cropArea.y + rect.top + 24;
                        setDragStart({ x: cropArea.x, y: cropArea.y });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                    ></div>
                    
                    <div 
                      className="absolute -top-3 -right-3 w-6 h-6 bg-blue-500 rounded-full border-3 border-white shadow-lg cursor-ne-resize"
                      style={{ pointerEvents: 'auto' }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        setDragStart({ x: cropArea.x + cropArea.width, y: cropArea.y });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        setDragStart({ x: cropArea.x + cropArea.width, y: cropArea.y });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                    ></div>
                    
                    <div 
                      className="absolute -bottom-3 -left-3 w-6 h-6 bg-blue-500 rounded-full border-3 border-white shadow-lg cursor-sw-resize"
                      style={{ pointerEvents: 'auto' }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        setDragStart({ x: cropArea.x, y: cropArea.y + cropArea.height });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        setDragStart({ x: cropArea.x, y: cropArea.y + cropArea.height });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                    ></div>
                    
                    <div 
                      className="absolute -bottom-3 -right-3 w-6 h-6 bg-blue-500 rounded-full border-3 border-white shadow-lg cursor-se-resize"
                      style={{ pointerEvents: 'auto' }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        setDragStart({ x: cropArea.x + cropArea.width, y: cropArea.y + cropArea.height });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        setDragStart({ x: cropArea.x + cropArea.width, y: cropArea.y + cropArea.height });
                        setDragType('resize');
                        setIsDragging(true);
                      }}
                    ></div>
                    
                    {/* Center area for moving */}
                    <div 
                      className="absolute inset-2 cursor-move bg-transparent"
                      style={{ pointerEvents: 'auto' }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const cursorPos = getCursorPosition(e);
                        setDragStart(cursorPos);
                        setDragType('move');
                        setIsDragging(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        const cursorPos = getCursorPosition(e);
                        setDragStart(cursorPos);
                        setDragType('move');
                        setIsDragging(true);
                      }}
                    ></div>
                    
                    {/* Size indicator */}
                    <div className="absolute -top-12 left-0 bg-blue-500 text-white text-sm px-4 py-2 rounded-lg shadow-lg font-medium pointer-events-none">
                      📏 {Math.round(cropArea.width)} × {Math.round(cropArea.height)}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Instructions overlay */}
              {(!cropArea.width || cropArea.width < 10) && !isDragging && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-gray-900/90 text-white px-8 py-6 rounded-2xl text-center max-w-xs shadow-xl border border-gray-700">
                    <div className="text-3xl mb-3">✂️</div>
                    <div className="text-lg font-medium">Drag anywhere to start cropping</div>
                    <div className="text-sm text-gray-300 mt-2">The entire image area is available</div>
                  </div>
                </div>
              )}
            </div>

        <div className="flex justify-center gap-2 sm:gap-4 p-3 sm:p-6 bg-gray-50">
  <button
    onClick={retakeImage}
    className="flex items-center justify-center flex-1 sm:flex-initial px-3 sm:px-6 py-2 sm:py-3 bg-gray-200 hover:bg-gray-300 rounded-2xl transition-all duration-300 transform hover:scale-105 text-gray-700 text-xs sm:text-base min-w-0"
  >
    <RotateCcw className="mr-1 sm:mr-2 flex-shrink-0" size={16} />
    <span className="truncate">Retake</span>
  </button>

  <button
    onClick={cropImage}
    disabled={!cropArea.width || cropArea.width < 20 || !cropArea.height || cropArea.height < 20}
    className="flex items-center justify-center flex-1 sm:flex-initial px-3 sm:px-8 py-2 sm:py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg font-medium text-xs sm:text-base min-w-0"
  >
    <Check className="mr-1 sm:mr-2 flex-shrink-0" size={16} />
    <span className="truncate">Crop & Continue</span>
  </button>
</div>
          </div>
        )}

        {/* Final Image Preview */}
        {!showCropper && (capturedImage || croppedImage) && (
          <div className="bg-white border border-gray-200 rounded-3xl shadow-lg overflow-hidden">
            <div className="p-6">
              <img
                src={croppedImage || capturedImage}
                alt="Final image"
                className="w-full rounded-2xl border border-gray-300 shadow-md"
              />
            </div>
            
           <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 p-4 sm:p-6 bg-gray-50">
  <button
    onClick={retakeImage}
    className="flex items-center justify-center text-white px-4 sm:px-6 py-3 bg-gradient-to-r from-blue-300 to-blue-500 hover:bg-gray-300 rounded-2xl transition-all duration-300 transform hover:scale-105 text-gray-700 w-full sm:w-auto text-sm sm:text-base"
  >
    <RotateCcw className="mr-2" size={18} />
    Retake
  </button>
              
             {croppedImage && (
    <button
      onClick={() => setShowCropper(true)}
      className="flex items-center justify-center px-4 sm:px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg w-full sm:w-auto text-sm sm:text-base"
    >
      <Crop className="mr-2" size={18} />
      Re-crop
    </button>
  )}
              
             <button
    onClick={sendToBackend}
    disabled={loading}
    className="flex items-center justify-center px-6 sm:px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg font-medium w-full sm:w-auto text-sm sm:text-base"
  >
    {loading ? (
      <Loader2 className="mr-2 animate-spin" size={18} />
    ) : (
      <Send className="mr-2" size={18} />
    )}
    {loading ? 'Analyzing...' : 'Get Solution'}
  </button>
            </div>
          </div>
        )}

        {/* AI Response with enhanced styling */}
        {responseText && responseText.answer && (
          <div className="bg-white border border-gray-200 rounded-3xl shadow-lg overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-900 text-2xl flex items-center">
                    <div className="w-4 h-4 bg-green-500 rounded-full mr-3 animate-pulse"></div>
                    🎯 Solution
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {new Date(responseText.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="p-8">
              <div className="prose prose-lg max-w-none">
                <div 
                  className="text-gray-800 leading-relaxed math-content"
                  dangerouslySetInnerHTML={{ 
                    __html: formatText(responseText.answer) 
                  }}
                  style={{
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                    lineHeight: '1.8'
                  }}
                />
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between items-center">
                <button
                  onClick={() => setResponseText('')}
                  className="text-gray-500 hover:text-gray-800 transition-colors"
                >
                  Clear Response
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(responseText.answer);
                  }}
                  className="px-6 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-2xl transition-all duration-300 transform hover:scale-105 border border-blue-200 font-medium"
                >
                  📋 Copy Solution
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hidden canvases for image processing */}
        <canvas ref={canvasRef} className="hidden" />
        <canvas ref={cropCanvasRef} className="hidden" />
      </div>
    </div>
  );
};

export default CameraScannerAI;