import { useEffect, useRef } from 'react';
import { animate } from 'animejs';

export type FeatureHoverAnimation = {
  contentRef: React.RefObject<HTMLDivElement | null>;
  addCheckboxRef: (ref: HTMLLIElement | null) => void;
  animateOnHover: () => void;
  stopAnimation: () => void;
};

export const useAnimeAnimation = (): FeatureHoverAnimation => {
  const contentRef = useRef<HTMLDivElement>(null);
  const borderRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const checkboxRefs = useRef<(HTMLLIElement | null)[]>([]);
  const headerRef = useRef<HTMLHeadingElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (!contentRef.current || isInitialized.current) return;

    // Create border element (hidden by default)
    const border = document.createElement('div');
    border.style.position = 'absolute';
    border.style.top = '0';
    border.style.left = '0';
    border.style.right = '0';
    border.style.bottom = '0';
    border.style.border = '1px solid rgba(255, 215, 0, 0.1)';
    border.style.borderRadius = '16px';
    border.style.pointerEvents = 'none';
    border.style.zIndex = '1';
    border.style.opacity = '0';
    border.style.transition = 'opacity 0.2s ease';
    borderRef.current = border;
    contentRef.current.appendChild(border);

    // Create circulating glow element
    const glow = document.createElement('div');
    glow.style.position = 'absolute';
    glow.style.top = '-2px';
    glow.style.left = '-2px';
    glow.style.right = '-2px';
    glow.style.bottom = '-2px';
    glow.style.borderRadius = '18px';
    glow.style.background = 'linear-gradient(45deg, transparent 30%, rgba(255, 215, 0, 0.3) 50%, transparent 70%)';
    glow.style.backgroundSize = '400% 400%';
    glow.style.backgroundPosition = '0% 0%';
    glow.style.opacity = '0';
    glow.style.pointerEvents = 'none';
    glow.style.zIndex = '0';
    glow.style.transition = 'opacity 0.2s ease';
    glowRef.current = glow;
    contentRef.current.appendChild(glow);

    // Find the header element and split text into characters immediately
    const header = contentRef.current.querySelector('h3');
    if (header) {
      headerRef.current = header as HTMLHeadingElement;
      const text = header.textContent || '';
      header.innerHTML = '';
      
      // Create individual spans for each character
      text.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char; // Preserve spaces
        span.style.display = 'inline-block';
        span.style.transition = 'transform 0.2s ease';
        span.style.willChange = 'transform'; // Optimize for animations
        header.appendChild(span);
      });
    }

    // Find the visual preview element - check multiple possible locations
    let visual = contentRef.current.parentElement?.querySelector('.feature-visual');
    if (!visual) {
      // Try finding it as a sibling within the feature-grid
      visual = contentRef.current.closest('.feature-grid')?.querySelector('.feature-visual');
    }
    if (!visual) {
      // Try finding it within the same container
      visual = contentRef.current.closest('.container')?.querySelector('.feature-visual');
    }
    
    if (visual) {
      visualRef.current = visual as HTMLDivElement;
      // Ensure the visual element can handle 3D transforms
      visualRef.current.style.transformStyle = 'preserve-3d';
      visualRef.current.style.backfaceVisibility = 'hidden';
      visualRef.current.style.willChange = 'transform';
      console.log('Visual element found:', visualRef.current.className, visualRef.current);
    } else {
      console.log('Visual element not found in any location');
    }

    isInitialized.current = true;

    return () => {
      if (borderRef.current) {
        borderRef.current.remove();
      }
      if (glowRef.current) {
        glowRef.current.remove();
      }
    };
  }, []);

  const handleMouseMove = (e: MouseEvent) => {
    if (!visualRef.current || !contentRef.current) {
      console.log('No visual ref or content ref for mouse tracking');
      return;
    }

    // Use the content area bounds for consistent mouse tracking
    const contentRect = contentRef.current.getBoundingClientRect();
    const centerX = contentRect.left + contentRect.width / 2;
    const centerY = contentRect.top + contentRect.height / 2;
    
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    
    const deltaX = mouseX - centerX;
    const deltaY = mouseY - centerY;
    
    const maxTilt = 15; // Increased for more visible effect
    const tiltX = (deltaY / (contentRect.height / 2)) * maxTilt;
    const tiltY = -(deltaX / (contentRect.width / 2)) * maxTilt;
    
    // Apply the tilt transform directly
    const transform = `translateY(0) perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.05)`;
    visualRef.current.style.transform = transform;
    
    console.log('Mouse tracking:', { 
      mouseX, mouseY, centerX, centerY, 
      deltaX, deltaY, tiltX, tiltY, 
      transform,
      visualElement: visualRef.current.className 
    });
  };

  const handleMouseLeave = () => {
    if (!visualRef.current) return;
    // Reset to the initial state (translateY(0) without tilt)
    visualRef.current.style.transform = 'translateY(0) perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
  };

  const animateOnHover = () => {
    if (!contentRef.current || !borderRef.current || !glowRef.current) return;

    // Add styling on hover (background and border only, no padding animation)
    contentRef.current.style.position = 'relative';
    contentRef.current.style.overflow = 'hidden';
    contentRef.current.style.background = 'rgba(255, 255, 255, 0.02)';
    contentRef.current.style.border = '1px solid rgba(255, 215, 0, 0.1)';
    contentRef.current.style.transition = 'all 0.2s ease';
    contentRef.current.style.boxShadow = '0 0 20px rgba(255, 215, 0, 0.3)';

    // Show border and glow
    borderRef.current.style.opacity = '1';
    glowRef.current.style.opacity = '1';

    // Animate circulating glow - slower and more subtle
    glowRef.current.style.animation = 'circulateGlow 3s ease-in-out forwards';

    // Animate border with higher frame rate (shorter duration for more frames)
    animate(borderRef.current, {
      borderColor: [
        { value: 'rgba(255, 215, 0, 0.3)', duration: 150 },
        { value: 'rgba(255, 215, 0, 0.1)', duration: 150 }
      ],
      easing: 'easeInOutSine',
      loop: true,
      direction: 'alternate'
    });

    // Animate header characters with wave effect (optimized)
    if (headerRef.current) {
      const spans = headerRef.current.querySelectorAll('span');
      spans.forEach((span, index) => {
        const element = span as HTMLElement;
        // Use requestAnimationFrame for smoother timing
        requestAnimationFrame(() => {
          animate(element, {
            translateY: [0, -12, 0],
            scale: [1, 1.15, 1],
            delay: index * 20,
            duration: 200,
            easing: 'easeInOutSine'
          });
        });
      });
    }

    // Add mouse tracking to both content area and visual element for better coverage
    contentRef.current.addEventListener('mousemove', handleMouseMove);
    contentRef.current.addEventListener('mouseleave', handleMouseLeave);
    console.log('Added mouse tracking to content area');
    
    if (visualRef.current) {
      visualRef.current.style.transition = 'transform 0.1s ease-out';
      visualRef.current.style.transform = 'translateY(0) perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
      visualRef.current.addEventListener('mousemove', handleMouseMove);
      visualRef.current.addEventListener('mouseleave', handleMouseLeave);
      console.log('Added mouse tracking to visual element as well');
    }

    // Animate specific visual elements based on the preview type
    if (visualRef.current) {
      const crosshair = visualRef.current.querySelector('.crosshair');
      const healthBar = visualRef.current.querySelector('.health-bar');
      const accountGrid = visualRef.current.querySelector('.account-grid');
      const stateFlow = visualRef.current.querySelector('.state-flow');

      if (crosshair) {
        // Animate crosshair
        animate(crosshair, {
          scale: [1, 1.2, 1],
          rotate: [0, 360],
          duration: 1000,
          easing: 'easeInOutSine'
        });
      }

      if (healthBar) {
        // Animate health bar
        animate(healthBar, {
          scale: [1, 1.1, 1],
          duration: 600,
          easing: 'easeInOutSine'
        });
        
        const healthFill = healthBar.querySelector('.health-fill');
        if (healthFill) {
          animate(healthFill, {
            width: ['60%', '90%', '60%'],
            duration: 800,
            easing: 'easeInOutSine'
          });
        }
      }

      if (accountGrid) {
        // Animate account windows
        const accountWindows = accountGrid.querySelectorAll('.account-window');
        accountWindows.forEach((window, index) => {
          animate(window as HTMLElement, {
            scale: [1, 1.1, 1],
            translateY: [0, -10, 0],
            delay: index * 100,
            duration: 500,
            easing: 'easeInOutSine'
          });
        });
      }

      if (stateFlow) {
        // Animate state nodes
        const stateNodes = stateFlow.querySelectorAll('.state-node');
        stateNodes.forEach((node, index) => {
          animate(node as HTMLElement, {
            scale: [1, 1.15, 1],
            translateY: [0, -5, 0],
            delay: index * 150,
            duration: 600,
            easing: 'easeInOutSine'
          });
        });
      }
    }

    // Animate checkboxes with movement towards text and glow effect
    checkboxRefs.current.forEach((checkbox, index) => {
      if (checkbox) {
        animate(checkbox, {
          scale: [1, 1.15, 1],
          translateX: [0, 10, 0], // Larger movement towards text
          color: [
            { value: '#ffd700', duration: 100 },
            { value: '#ffffff', duration: 100 }
          ],
          textShadow: [
            { value: '0 0 5px rgba(255, 215, 0, 0)', duration: 0 },
            { value: '0 0 10px rgba(255, 215, 0, 0.8)', duration: 100 },
            { value: '0 0 5px rgba(255, 215, 0, 0)', duration: 100 }
          ],
          delay: index * 30,
          duration: 300,
          easing: 'easeInOutSine'
        });
      }
    });
  };

  const stopAnimation = () => {
    if (!contentRef.current || !borderRef.current || !glowRef.current) return;

    // Remove styling (except padding which is static)
    contentRef.current.style.position = '';
    contentRef.current.style.overflow = '';
    contentRef.current.style.background = '';
    contentRef.current.style.border = '';
    contentRef.current.style.transition = '';
    contentRef.current.style.boxShadow = '';

    // Hide border and glow
    borderRef.current.style.opacity = '0';
    glowRef.current.style.opacity = '0';
    glowRef.current.style.animation = 'none';

    // Remove mouse tracking from both elements
    contentRef.current.removeEventListener('mousemove', handleMouseMove);
    contentRef.current.removeEventListener('mouseleave', handleMouseLeave);
    
    if (visualRef.current) {
      visualRef.current.removeEventListener('mousemove', handleMouseMove);
      visualRef.current.removeEventListener('mouseleave', handleMouseLeave);
      visualRef.current.style.transform = 'translateY(0) perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
      visualRef.current.style.transition = '';
    }

    // Reset header characters
    if (headerRef.current) {
      const spans = headerRef.current.querySelectorAll('span');
      spans.forEach((span) => {
        animate(span as HTMLElement, {
          translateY: 0,
          scale: 1,
          duration: 150,
          easing: 'easeInOutSine'
        });
      });
    }

    // Reset specific visual elements
    if (visualRef.current) {
      const crosshair = visualRef.current.querySelector('.crosshair');
      const healthBar = visualRef.current.querySelector('.health-bar');
      const accountGrid = visualRef.current.querySelector('.account-grid');
      const stateFlow = visualRef.current.querySelector('.state-flow');

      if (crosshair) {
        animate(crosshair, {
          scale: 1,
          rotate: 0,
          duration: 300,
          easing: 'easeInOutSine'
        });
      }

      if (healthBar) {
        animate(healthBar, {
          scale: 1,
          duration: 300,
          easing: 'easeInOutSine'
        });
        
        const healthFill = healthBar.querySelector('.health-fill');
        if (healthFill) {
          animate(healthFill, {
            width: '60%',
            duration: 300,
            easing: 'easeInOutSine'
          });
        }
      }

      if (accountGrid) {
        const accountWindows = accountGrid.querySelectorAll('.account-window');
        accountWindows.forEach((window) => {
          animate(window as HTMLElement, {
            scale: 1,
            translateY: 0,
            duration: 300,
            easing: 'easeInOutSine'
          });
        });
      }

      if (stateFlow) {
        const stateNodes = stateFlow.querySelectorAll('.state-node');
        stateNodes.forEach((node) => {
          animate(node as HTMLElement, {
            scale: 1,
            translateY: 0,
            duration: 300,
            easing: 'easeInOutSine'
          });
        });
      }
    }

    // Reset checkboxes
    checkboxRefs.current.forEach((checkbox) => {
      if (checkbox) {
        animate(checkbox, {
          scale: 1,
          translateX: 0,
          color: '#ffffff',
          textShadow: 'none',
          duration: 150,
          easing: 'easeInOutSine'
        });
      }
    });
  };

  const addCheckboxRef = (ref: HTMLLIElement | null) => {
    if (ref && !checkboxRefs.current.includes(ref)) {
      checkboxRefs.current.push(ref);
    }
  };

  return {
    contentRef,
    addCheckboxRef,
    animateOnHover,
    stopAnimation
  };
}; 