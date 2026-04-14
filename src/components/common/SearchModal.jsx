import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaTimes, FaArrowRight, FaHome, FaFileAlt, FaStar, FaPhone, FaExclamationTriangle, FaQuestionCircle, FaUser, FaClipboardList, FaBug } from 'react-icons/fa';

const SearchModal = ({ isOpen, onClose, t }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const modalRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Define all searchable items
  const searchableItems = [
    // Pages
    { 
      name: 'Home', 
      path: '/', 
      icon: <FaHome />, 
      category: 'Page',
      keywords: ['home', 'main', 'start', 'index']
    },
    { 
      name: t?.login || 'Login', 
      path: '/login', 
      icon: <FaUser />, 
      category: 'Page',
      keywords: ['login', 'sign in', 'log in', 'account']
    },
    { 
      name: t?.register || 'Register', 
      path: '/register', 
      icon: <FaUser />, 
      category: 'Page',
      keywords: ['register', 'sign up', 'create account', 'new account']
    },
    { 
      name: t?.reportIssue || 'Report Issue', 
      path: '/report-issue', 
      icon: <FaFileAlt />, 
      category: 'Action',
      keywords: ['report', 'complaint', 'issue', 'problem', 'file complaint']
    },
    { 
      name: t?.myIssues || 'My Issues', 
      path: '/my-issues', 
      icon: <FaClipboardList />, 
      category: 'Action',
      keywords: ['my issues', 'my complaints', 'track', 'status']
    },
    { 
      name: t?.appFeedback || 'App Feedback', 
      path: '/app-feedback', 
      icon: <FaStar />, 
      category: 'Feedback',
      keywords: ['feedback', 'rating', 'review', 'suggestions']
    },
    { 
      name: t?.appComplaints || 'App Complaint', 
      path: '/app-complaint', 
      icon: <FaBug />, 
      category: 'Feedback',
      keywords: ['app issue', 'technical', 'bug', 'problem with app']
    },
    { 
      name: t?.contactUs || 'Contact Us', 
      path: '/contact', 
      icon: <FaPhone />, 
      category: 'Support',
      keywords: ['contact', 'phone', 'email', 'reach', 'support']
    },
    { 
      name: t?.emergency || 'Emergency Numbers', 
      path: '/emergency', 
      icon: <FaExclamationTriangle />, 
      category: 'Support',
      keywords: ['emergency', 'police', 'ambulance', 'fire', 'help']
    },
    { 
      name: t?.help || 'Help', 
      path: '/help', 
      icon: <FaQuestionCircle />, 
      category: 'Support',
      keywords: ['help', 'guide', 'tutorial', 'support']
    },
    { 
      name: t?.privacy || 'Privacy Policy', 
      path: '/privacy', 
      icon: <FaFileAlt />, 
      category: 'Legal',
      keywords: ['privacy', 'policy', 'data']
    },
    { 
      name: t?.terms || 'Terms of Use', 
      path: '/terms', 
      icon: <FaFileAlt />, 
      category: 'Legal',
      keywords: ['terms', 'conditions', 'terms of use']
    },
    { 
      name: t?.disclaimer || 'Disclaimer', 
      path: '/disclaimer', 
      icon: <FaFileAlt />, 
      category: 'Legal',
      keywords: ['disclaimer', 'legal']
    }
  ];

  // Add department pages if logged in
  const departments = [
    { name: 'Road Department', path: '/report-issue?dept=road', icon: '🛣️', category: 'Department', keywords: ['road', 'pothole', 'transport'] },
    { name: 'Water Department', path: '/report-issue?dept=water', icon: '💧', category: 'Department', keywords: ['water', 'leakage', 'supply'] },
    { name: 'Electricity Department', path: '/report-issue?dept=electricity', icon: '⚡', category: 'Department', keywords: ['electricity', 'power', 'cut'] },
    { name: 'Garbage Department', path: '/report-issue?dept=garbage', icon: '🗑️', category: 'Department', keywords: ['garbage', 'waste', 'cleaning'] },
    { name: 'Infrastructure Department', path: '/report-issue?dept=infrastructure', icon: '🏗️', category: 'Department', keywords: ['infrastructure', 'streetlight', 'drain'] },
    { name: 'Education Department', path: '/report-issue?dept=education', icon: '📚', category: 'Department', keywords: ['education', 'school', 'college'] }
  ];

  const allItems = [...searchableItems, ...departments];

 // Search function
useEffect(() => {
  if (searchTerm.trim() === '') {
    setSearchResults([]);
    return;
  }

  const term = searchTerm.toLowerCase().trim();
  const results = allItems.filter(item => {
    // Search by name
    if (item.name.toLowerCase().includes(term)) return true;
    // Search by keywords
    if (item.keywords && item.keywords.some(keyword => keyword.toLowerCase().includes(term))) return true;
    // Search by category
    if (item.category && item.category.toLowerCase().includes(term)) return true;
    return false;
  });

  setSearchResults(results);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [searchTerm]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
      if (e.key === 'k' && (e.ctrlKey || e.metaKey) && !isOpen) {
        e.preventDefault();
        onClose(); // Actually open the modal
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isOpen]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  // Handle navigation
  const handleNavigate = (path) => {
    navigate(path);
    onClose();
    setSearchTerm('');
  };

  if (!isOpen) return null;

  return (
    <div className="search-modal-overlay">
      <div className="search-modal-container" ref={modalRef}>
        <div className="search-modal-header">
          <div className="search-input-wrapper">
            <FaSearch className="search-icon-modal" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search for pages, features, departments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input-modal"
            />
            {searchTerm && (
              <button 
                className="clear-search-btn"
                onClick={() => setSearchTerm('')}
              >
                <FaTimes />
              </button>
            )}
          </div>
          <button className="close-modal-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="search-modal-body">
          {searchTerm === '' ? (
            <div className="search-suggestions">
              <h4>Popular Searches</h4>
              <div className="suggestions-grid">
                <button onClick={() => setSearchTerm('report')} className="suggestion-chip">
                  Report Issue
                </button>
                <button onClick={() => setSearchTerm('feedback')} className="suggestion-chip">
                  Feedback
                </button>
                <button onClick={() => setSearchTerm('emergency')} className="suggestion-chip">
                  Emergency
                </button>
                <button onClick={() => setSearchTerm('contact')} className="suggestion-chip">
                  Contact
                </button>
                <button onClick={() => setSearchTerm('track')} className="suggestion-chip">
                  Track Complaint
                </button>
              </div>
              <div className="quick-links">
                <h4>Quick Links</h4>
                <div className="quick-links-grid">
                  {searchableItems.slice(0, 6).map((item, idx) => (
                    <button key={idx} onClick={() => handleNavigate(item.path)} className="quick-link">
                      <span className="quick-link-icon">{item.icon}</span>
                      <span className="quick-link-text">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <p className="search-hint">⌘K or Ctrl+K to open search</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="no-results">
              <FaSearch className="no-results-icon" />
              <h4>No results found</h4>
              <p>Try searching for something else</p>
            </div>
          ) : (
            <div className="search-results">
              {Object.entries(
                searchResults.reduce((groups, item) => {
                  const category = item.category || 'General';
                  if (!groups[category]) groups[category] = [];
                  groups[category].push(item);
                  return groups;
                }, {})
              ).map(([category, items]) => (
                <div key={category} className="result-category">
                  <h4 className="category-title">{category}</h4>
                  <div className="results-list">
                    {items.map((item, idx) => (
                      <button
                        key={idx}
                        className="result-item"
                        onClick={() => handleNavigate(item.path)}
                      >
                        <div className="result-icon">{item.icon}</div>
                        <div className="result-content">
                          <div className="result-name">{item.name}</div>
                          {item.keywords && (
                            <div className="result-keywords">
                              {item.keywords.slice(0, 2).map((kw, i) => (
                                <span key={i} className="keyword-tag">{kw}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <FaArrowRight className="result-arrow" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="search-modal-footer">
          <span>Press <kbd>ESC</kbd> to close</span>
          <span>Press <kbd>↵</kbd> to select</span>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;