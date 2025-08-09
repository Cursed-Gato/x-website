import React from 'react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import type { FeatureHoverAnimation } from '../hooks/useAnimeAnimation';

export type FeatureSectionProps = {
  id: string;
  title: string;
  description: string;
  bullets: string[];
  visual: React.ReactNode;
  visualFirst?: boolean;
  animation: FeatureHoverAnimation;
  ornamentsVariant?: 'a' | 'b' | 'c' | 'd';
};

/**
 * FeatureSection is a small layout component that renders a titled feature
 * with an optional visual on either side. It wires up:
 * - intersection-based reveal animation via useScrollAnimation
 * - hover/tilt/checkbox micro-animations via the provided animation hook
 *
 * Keeping this component simple helps make App.tsx much more readable.
 */
const FeatureSection: React.FC<FeatureSectionProps> = ({
  id,
  title,
  description,
  bullets,
  visual,
  visualFirst = false,
  animation,
  ornamentsVariant = 'a',
}) => {
  const sectionRef = useScrollAnimation();

  const renderOrnaments = () => {
    switch (ornamentsVariant) {
      case 'b':
        return (
          <div className="feature-ornaments">
            <div className="ring ring-1"></div>
            <div className="tri tri-2"></div>
          </div>
        );
      case 'c':
        return (
          <div className="feature-ornaments">
            <div className="ring ring-2"></div>
            <div className="tri tri-3"></div>
          </div>
        );
      case 'd':
        return (
          <div className="feature-ornaments">
            <div className="ring ring-3"></div>
            <div className="tri tri-4"></div>
          </div>
        );
      default:
        return (
          <div className="feature-ornaments">
            <div className="ring ring-1"></div>
            <div className="ring ring-2"></div>
            <div className="tri tri-1"></div>
          </div>
        );
    }
  };

  return (
    <section ref={sectionRef} id={id} className="content-section feature-section">
      <div className="container">
        {renderOrnaments()}
        <div className="feature-grid">
          {visualFirst && <div className="feature-visual">{visual}</div>}

          <div
            ref={animation.contentRef}
            className="feature-content"
            onMouseEnter={animation.animateOnHover}
            onMouseLeave={animation.stopAnimation}
          >
            <h3>{title}</h3>
            <p>{description}</p>
            <ul className="feature-list">
              {bullets.map((item, idx) => (
                <li key={idx} ref={animation.addCheckboxRef}>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {!visualFirst && <div className="feature-visual">{visual}</div>}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;

