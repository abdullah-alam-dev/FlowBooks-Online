import React from 'react';
import './Loader.css';

const Loader = ({ 
  type = "spinner", 
  message = "Saving account...", 
  subMessage = "Please wait while we process your request",
  overlay = true 
}) => {
  const renderLoader = () => {
    switch (type) {
      case "dots":
        return (
          <div className="flowbooks-loader-dots">
            <div></div>
            <div></div>
            <div></div>
          </div>
        );
      case "pulse":
        return <div className="pulse-loader"></div>;
      case "wave":
        return (
          <div className="wave-loader">
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>
        );
      default:
        return <div className="flowbooks-loader"></div>;
    }
  };

  const loaderContent = (
    <div className="loader-container">
      {renderLoader()}
      <div className="loader-text">{message}</div>
      {subMessage && <div className="loader-subtext">{subMessage}</div>}
    </div>
  );

  if (overlay) {
    return <div className="loader-overlay">{loaderContent}</div>;
  }

  return loaderContent;
};

export default Loader;