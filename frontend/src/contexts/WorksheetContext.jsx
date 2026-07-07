import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

const WorksheetContext = createContext();

export const useWorksheet = () => {
  const context = useContext(WorksheetContext);
  if (!context) {
    throw new Error('useWorksheet must be used within a WorksheetProvider');
  }
  return context;
};

export const WorksheetProvider = ({ children }) => {
  // Store assessments by chapterId: { [chapterId]: assessmentData }
  const [worksheets, setWorksheets] = useState({});
  const worksheetsRef = useRef(worksheets);

  // Keep ref in sync with state
  useEffect(() => {
    worksheetsRef.current = worksheets;
  }, [worksheets]);

  // Get worksheet data for a specific chapter
  const getWorksheet = useCallback((chapterId) => {
    return worksheetsRef.current[chapterId] || null;
  }, []);

  // Save worksheet data for a specific chapter
  const saveWorksheet = useCallback((chapterId, assessmentData) => {
    setWorksheets(prev => ({
      ...prev,
      [chapterId]: assessmentData
    }));
  }, []);

  // Clear worksheet data for a specific chapter
  const clearWorksheet = useCallback((chapterId) => {
    setWorksheets(prev => {
      const updated = { ...prev };
      delete updated[chapterId];
      return updated;
    });
  }, []);

  // Clear all worksheets
  const clearAllWorksheets = useCallback(() => {
    setWorksheets({});
  }, []);

  const value = {
    worksheets,
    getWorksheet,
    saveWorksheet,
    clearWorksheet,
    clearAllWorksheets
  };

  return (
    <WorksheetContext.Provider value={value}>
      {children}
    </WorksheetContext.Provider>
  );
};

