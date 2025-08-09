import { useEffect } from 'react';
import { animate } from 'animejs';

export const usePricingToggle = () => {
  useEffect(() => {
    const handleToggleClick = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      
      const target = e.target as HTMLElement;
      if (!target.classList.contains('toggle-option')) return;

      const plan = target.dataset.plan;
      if (!plan) return;

      // Don't do anything if already active
      if (target.classList.contains('active')) return;

      console.log('Switching to plan:', plan);

      // Update toggle buttons
      const allOptions = document.querySelectorAll('.toggle-option');
      allOptions.forEach(option => option.classList.remove('active'));
      target.classList.add('active');

      // Move slider
      const slider = document.querySelector('.toggle-slider') as HTMLElement;
      if (slider) {
        if (plan === 'paid') {
          slider.style.transform = 'translateX(100%)';
        } else {
          slider.style.transform = 'translateX(0%)';
        }
      }

      // Switch pricing plans with morphing animations
      const allPlans = document.querySelectorAll('.pricing-plan');
      const currentActive = document.querySelector('.pricing-plan.active');
      const targetPlan = document.querySelector(`.${plan}-plan`);
      
      if (currentActive && targetPlan) {
        // Animate out current plan with morphing effects
        animatePlanOut(currentActive as HTMLElement);
        
        // Switch plans after animation
        setTimeout(() => {
          allPlans.forEach(planElement => {
            planElement.classList.remove('active', 'exiting-left', 'exiting-right');
          });
          
          targetPlan.classList.add('active');
          
          // Animate in new plan with morphing effects
          animatePlanIn(targetPlan as HTMLElement);
        }, 300);
      }
    };

    const animatePlanOut = (planElement: HTMLElement) => {
      // Animate text elements out with morphing effects
      const title = planElement.querySelector('h3');
      const price = planElement.querySelector('.price');
      const period = planElement.querySelector('.period');
      const featureItems = planElement.querySelectorAll('.plan-features li');
      
      if (title) {
        animate(title, {
          opacity: [1, 0],
          translateY: [0, -20],
          scale: [1, 0.8],
          duration: 200,
          easing: 'easeInQuad'
        });
      }
      
      if (price) {
        animate(price, {
          opacity: [1, 0],
          scale: [1, 0.8],
          rotateX: [0, 90],
          duration: 200,
          easing: 'easeInQuad'
        });
      }
      
      if (period) {
        animate(period, {
          opacity: [1, 0],
          translateX: [0, 20],
          duration: 200,
          easing: 'easeInQuad'
        });
      }
      
      featureItems.forEach((item, index) => {
        animate(item, {
          opacity: [1, 0],
          translateX: [0, -30],
          scale: [1, 0.9],
          duration: 150,
          delay: index * 20,
          easing: 'easeInQuad'
        });
      });
    };

    const animatePlanIn = (planElement: HTMLElement) => {
      // Animate text elements in with morphing effects
      const title = planElement.querySelector('h3');
      const price = planElement.querySelector('.price');
      const period = planElement.querySelector('.period');
      const featureItems = planElement.querySelectorAll('.plan-features li');
      
      if (title) {
        animate(title, {
          opacity: [0, 1],
          translateY: [20, 0],
          scale: [0.8, 1],
          duration: 300,
          delay: 100,
          easing: 'easeOutCubic'
        });
      }
      
      if (price) {
        animate(price, {
          opacity: [0, 1],
          scale: [0.8, 1],
          rotateX: [-90, 0],
          duration: 300,
          delay: 150,
          easing: 'easeOutCubic'
        });
      }
      
      if (period) {
        animate(period, {
          opacity: [0, 1],
          translateX: [-20, 0],
          duration: 300,
          delay: 200,
          easing: 'easeOutCubic'
        });
      }
      
      featureItems.forEach((item, index) => {
        animate(item, {
          opacity: [0, 1],
          translateX: [30, 0],
          scale: [0.9, 1],
          duration: 250,
          delay: 250 + (index * 30),
          easing: 'easeOutCubic'
        });
      });
    };

    const handlePaymentMethodClick = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      
      const target = e.target as HTMLElement;
      if (!target.closest('.payment-option')) return;

      const paymentOption = target.closest('.payment-option') as HTMLElement;
      const method = paymentOption.dataset.method;
      if (!method) return;

      // Don't do anything if already active
      if (paymentOption.classList.contains('active')) return;

      console.log('Selected payment method:', method);

      // Update payment method buttons
      const allPaymentOptions = document.querySelectorAll('.payment-option');
      allPaymentOptions.forEach(option => option.classList.remove('active'));
      paymentOption.classList.add('active');

      // Update the main price display based on selected method
      const priceElement = document.querySelector('.paid-plan .price');
      if (priceElement) {
        const prices = {
          crypto: '$100',
          cashapp: '$110',
          paypal: '$125'
        };
        priceElement.textContent = prices[method as keyof typeof prices];
      }
    };

    // Wait for DOM to be ready
    const initializeToggle = () => {
      const toggleOptions = document.querySelectorAll('.toggle-option');
      
      if (toggleOptions.length === 0) {
        // Retry after a short delay if elements aren't found
        setTimeout(initializeToggle, 100);
        return;
      }

      console.log('Initializing pricing toggle with', toggleOptions.length, 'options');

      toggleOptions.forEach(option => {
        option.addEventListener('click', handleToggleClick);
      });

      // Add payment method listeners
      const paymentOptions = document.querySelectorAll('.payment-option');
      paymentOptions.forEach(option => {
        option.addEventListener('click', handlePaymentMethodClick);
      });

      console.log('Initialized payment methods with', paymentOptions.length, 'options');

      // Store references for cleanup
      (window as any).pricingToggleCleanup = () => {
        toggleOptions.forEach(option => {
          option.removeEventListener('click', handleToggleClick);
        });
        paymentOptions.forEach(option => {
          option.removeEventListener('click', handlePaymentMethodClick);
        });
      };
    };

    initializeToggle();

    // Cleanup
    return () => {
      if ((window as any).pricingToggleCleanup) {
        (window as any).pricingToggleCleanup();
      }
    };
  }, []);

  return {};
};