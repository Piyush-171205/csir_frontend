import React from 'react';
import { Link } from 'react-router-dom';

const TopBar = ({ isLoggedIn, t, language, setLanguage }) => {
  const languages = [
    { code: 'english', label: 'English' },
    { code: 'hindi', label: 'हिन्दी' },
    { code: 'marathi', label: 'मराठी' }
  ];

  const handleLanguageChange = (langCode) => {
    setLanguage(langCode);
  };

  return (
    <div className="top-bar">
      <div className="language-switcher">
        {languages.map(lang => (
          <button
            key={lang.code}
            className={language === lang.code ? 'active' : ''}
            onClick={() => handleLanguageChange(lang.code)}
          >
            {lang.label}
          </button>
        ))}
      </div>
      {!isLoggedIn && (
        <Link to="/register" className="register-top-btn">
          {t.register}
        </Link>
      )}
    </div>
  );
};

export default TopBar;