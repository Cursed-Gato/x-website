import React from 'react';
import '../App.css';
import Navbar from '../components/Navbar';
import FeatureSection from '../components/FeatureSection';
import { useAnimeAnimation } from '../hooks/useAnimeAnimation';
import { usePricingToggle } from '../hooks/usePricingToggle';

const Home: React.FC = () => {
  const aimAnimation = useAnimeAnimation();
  const lifeAnimation = useAnimeAnimation();
  const multiboxAnimation = useAnimeAnimation();
  const stateMachineAnimation = useAnimeAnimation();

  usePricingToggle();

  return (
    <div className="App">
      <Navbar />
      <main className="main-content">
        <section className="hero-section">
          <div className="hero-decor">
            <div className="hero-aurora"></div>
            <div className="hero-grid"></div>
            <div className="particles">
              <span></span><span></span><span></span><span></span><span></span><span></span>
              <span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
          <div className="hero-container">
            <h1 className="hero-title">Welcome to X Client</h1>
            <p className="hero-subtitle">
              The ultimate RotMG hacked client, with dungeon automation and multiboxing capabilities.
            </p>
            <div className="hero-buttons">
              <button className="btn btn-primary">Get Started</button>
              <button className="btn btn-secondary">Learn More</button>
            </div>
          </div>
        </section>
        
        <section id="features" className="content-section">
          <div className="container">
            <h2>Features Overview</h2>
            <p>
              Discover the powerful mods that make X Client the ultimate choice for RotMG players. 
              From advanced aiming assistance to automated gameplay, we have everything you need.
            </p>
          </div>
        </section>

        <FeatureSection
          id="aim"
          title="Advanced Aim Assistance"
          description="Master precision targeting with our advanced aim assistance system. Improve your accuracy and reaction time with intelligent targeting algorithms that adapt to your playstyle and game conditions."
          bullets={[
            'Precision targeting algorithms',
            'Adaptive aim assistance',
            'Customizable sensitivity settings',
            'Real-time target prediction',
          ]}
          visual={(
            <div className="aim-preview">
              <div className="crosshair"></div>
              <div className="target-dots">
                <div className="target-dot"></div>
                <div className="target-dot"></div>
                <div className="target-dot"></div>
              </div>
            </div>
          )}
          animation={aimAnimation}
          ornamentsVariant="a"
        />

        <FeatureSection
          id="life"
          title="Life Protection System"
          description="Stay alive with our advanced life protection features. Auto Nexus and Auto Dodge work together to keep your character safe from deadly situations. Never lose another character to unexpected damage."
          bullets={[
            'Intelligent Auto Nexus system',
            'Advanced Auto Dodge algorithms',
            'Predictive damage avoidance',
            'Customizable safety thresholds',
          ]}
          visualFirst
          visual={(
            <div className="life-preview">
              <div className="health-bar">
                <div className="health-fill"></div>
              </div>
              <div className="life-indicators">
                <div className="life-indicator active">Auto Nexus</div>
                <div className="life-indicator active">Auto Dodge</div>
                <div className="life-indicator">Anti Debuff</div>
              </div>
            </div>
          )}
          animation={lifeAnimation}
          ornamentsVariant="b"
        />

        <FeatureSection
          id="multibox"
          title="Multi-Account Management"
          description="Play with multiple accounts simultaneously with our powerful multiboxing system. Control up to 24 accounts at once, coordinate attacks, and maximize your efficiency in dungeons and farming."
          bullets={[
            'Up to 24 simultaneous accounts',
            'Synchronized character control',
            'Coordinated dungeon runs',
            'Efficient farming automation',
          ]}
          visual={(
            <div className="multibox-preview">
              <div className="account-grid">
                <div className="account-window"></div>
                <div className="account-window"></div>
                <div className="account-window"></div>
                <div className="account-window"></div>
              </div>
            </div>
          )}
          animation={multiboxAnimation}
          ornamentsVariant="c"
        />

        <FeatureSection
          id="state-machine"
          title="State Machine Framework"
          description="Create powerful automation with our state machine framework. Design custom automation sequences for dungeons, farming, and complex gameplay scenarios. Let the game play itself while you focus on strategy."
          bullets={[
            'Custom state machine builder',
            'Automated dungeon completion',
            'Complex farming sequences',
            'Conditional logic support',
          ]}
          visualFirst
          visual={(
            <div className="state-machine-preview">
              <div className="state-flow">
                <div className="state-node">Start</div>
                <div className="state-arrow">→</div>
                <div className="state-node">Fight</div>
                <div className="state-arrow">→</div>
                <div className="state-node">Loot</div>
                <div className="state-arrow">→</div>
                <div className="state-node">End</div>
              </div>
            </div>
          )}
          animation={stateMachineAnimation}
          ornamentsVariant="d"
        />

        <section id="pricing" className="content-section pricing-section">
          <div className="container">
            <h2>Choose Your Plan</h2>
            
            <div className="pricing-card">
              <div className="pricing-toggle">
                <div className="toggle-background">
                  <div className="toggle-slider"></div>
                  <div className="toggle-options">
                    <button className="toggle-option active" data-plan="free">Free</button>
                    <button className="toggle-option" data-plan="paid">Paid</button>
                  </div>
                </div>
              </div>
              
              <div className="pricing-content">
                <div className="pricing-plan free-plan active">
                  <div className="plan-header">
                    <h3>Free Plan</h3>
                    <div className="plan-price">
                      <span className="price">$0</span>
                      <span className="period">/month</span>
                    </div>
                  </div>
                  <div className="plan-features">
                    <ul>
                      <li>✓ Basic aim assistance</li>
                      <li>✓ Simple auto nexus</li>
                      <li>✓ Up to 2 accounts</li>
                      <li>✓ Community support</li>
                      <li>✗ Advanced state machines</li>
                      <li>✗ Premium features</li>
                    </ul>
                  </div>
                  <button className="plan-button">Get Started</button>
                </div>
                
                <div className="pricing-plan paid-plan">
                  <div className="plan-header">
                    <h3>Paid Plan</h3>
                    <div className="plan-price">
                      <span className="price">$100</span>
                      <span className="period">lifetime</span>
                    </div>
                    <div className="payment-methods">
                      <div className="payment-options">
                        <button className="payment-option active" data-method="crypto">
                          <span className="payment-icon">₿</span>
                        </button>
                        <button className="payment-option" data-method="cashapp">
                          <svg className="payment-icon" viewBox="0 0 30 30" fill="none">
                            <rect width="30" height="30" rx="6" fill="#00D632"/>
                            <text x="15" y="21" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">$</text>
                          </svg>
                        </button>
                        <button className="payment-option" data-method="paypal">
                          <svg className="payment-icon" viewBox="0 0 30 30" fill="none">
                            <rect width="30" height="30" rx="6" fill="#0070E0"/>
                            <text x="15" y="21" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">P</text>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="plan-features">
                    <ul>
                      <li>✓ Advanced aim assistance</li>
                      <li>✓ Smart auto nexus & dodge</li>
                      <li>✓ Up to 24 accounts</li>
                      <li>✓ Priority support</li>
                      <li>✓ State machine framework</li>
                      <li>✓ All premium features</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;

