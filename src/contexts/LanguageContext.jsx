import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    // Load saved language from localStorage
    const saved = localStorage.getItem('csir_language');
    return saved || 'english';
  });

  // Save to localStorage whenever language changes
  const changeLanguage = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('csir_language', newLang);
  };

  // Get translations for current language
  const { content } = require('../data/translations');
  const t = content[language];

  const value = {
    language,
    setLanguage: changeLanguage,
    t,
    content: content // Expose full content if needed
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};