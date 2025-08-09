import React from 'react';
import './Navbar.css';

const Navbar: React.FC = () => {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const scrollToPricing = (plan: 'free' | 'paid') => {
    // First scroll to the pricing section
    scrollToSection('pricing');
    
    // Then switch to the specified plan after a short delay
    setTimeout(() => {
      const targetOption = document.querySelector(`[data-plan="${plan}"]`) as HTMLElement;
      if (targetOption && !targetOption.classList.contains('active')) {
        targetOption.click();
      }
    }, 500); // Wait for scroll to complete
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <div className="logo-container">
            <svg 
              width="32" 
              height="32" 
              viewBox="0 0 24 24" 
              fill="currentColor"
              className="x-logo"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
            <span className="logo-text">X Client</span>
          </div>
        </div>
        
        <div className="navbar-menu">
          <div className="nav-item">
            <span className="nav-link">Features</span>
            <div className="nav-dropdown">
              <div className="dropdown-content">
                <a href="#features" onClick={() => scrollToSection('features')}>Overview</a>
                <a href="#aim" onClick={() => scrollToSection('aim')}>Aim</a>
                <a href="#life" onClick={() => scrollToSection('life')}>Life</a>
                <a href="#multibox" onClick={() => scrollToSection('multibox')}>Multibox</a>
                <a href="#state-machine" onClick={() => scrollToSection('state-machine')}>State Machine</a>
              </div>
            </div>
          </div>
          
          <div className="nav-item">
            <span className="nav-link">Pricing</span>
            <div className="nav-dropdown">
              <div className="dropdown-content">
                <a href="#pricing" onClick={() => scrollToPricing('free')}>Free</a>
                <a href="#pricing" onClick={() => scrollToPricing('paid')}>Paid</a>
              </div>
            </div>
          </div>
          
          <div className="nav-item">
            <a className="nav-link" href="/states">States</a>
            <div className="nav-dropdown">
              <div className="dropdown-content">
                <a href="/states#saved">Saved</a>
                <a href="/states#add">Add</a>
                <a href="/states#explore">Explore</a>
              </div>
            </div>
          </div>

          <div className="nav-item">
            <a className="nav-link" href="/docs/">Docs</a>
          </div>
          
          <div className="nav-item">
            <span className="nav-link nav-link-highlighted">Download</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar; 