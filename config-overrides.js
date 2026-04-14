module.exports = function override(config, env) {
  // Ignore source map warnings from html2pdf.js
  config.ignoreWarnings = [
    /Failed to parse source map/,
    /node_modules\/html2pdf\.js/
  ];
  return config;
};