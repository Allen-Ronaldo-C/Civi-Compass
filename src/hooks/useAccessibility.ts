import { useState, useEffect, useCallback, useRef } from 'react';

interface AccessibilitySettings {
  highContrast: boolean;
  reducedMotion: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  keyboardNavigation: boolean;
  screenReaderOptimized: boolean;
  focusVisible: boolean;
}

export function useAccessibility() {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    highContrast: false,
    reducedMotion: false,
    fontSize: 'medium',
    keyboardNavigation: true,
    screenReaderOptimized: false,
    focusVisible: true,
  });

  const [focusedElement, setFocusedElement] = useState<HTMLElement | null>(null);

  // Detect system preferences on mount
  useEffect(() => {
    // Detect high contrast preference
    if (window.matchMedia && window.matchMedia('(prefers-contrast: high)').matches) {
      setSettings(prev => ({ ...prev, highContrast: true }));
    }

    // Detect reduced motion preference
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSettings(prev => ({ ...prev, reducedMotion: true }));
    }

    // Load saved preferences
    try {
      const saved = localStorage.getItem('vsa_accessibility_settings');
      if (saved) {
        const parsedSettings = JSON.parse(saved);
        setSettings(prev => ({ ...prev, ...parsedSettings }));
      }
    } catch (error) {
      console.warn('Failed to load accessibility settings:', error);
    }
  }, []);

  // Apply settings to document
  useEffect(() => {
    const root = document.documentElement;
    
    // High contrast mode
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Reduced motion
    if (settings.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }

    // Font size
    root.classList.remove('font-small', 'font-medium', 'font-large', 'font-extra-large');
    root.classList.add(`font-${settings.fontSize}`);

    // Screen reader optimization
    if (settings.screenReaderOptimized) {
      root.classList.add('screen-reader-optimized');
    } else {
      root.classList.remove('screen-reader-optimized');
    }

    // Focus visible
    if (settings.focusVisible) {
      root.classList.add('focus-visible');
    } else {
      root.classList.remove('focus-visible');
    }
  }, [settings]);

  // Update settings and save to localStorage
  const updateSettings = useCallback((newSettings: Partial<AccessibilitySettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    
    try {
      localStorage.setItem('vsa_accessibility_settings', JSON.stringify(updatedSettings));
    } catch (error) {
      console.warn('Failed to save accessibility settings:', error);
    }
  }, [settings]);

  return {
    settings,
    updateSettings,
    focusedElement,
    setFocusedElement,
  };
}

// Keyboard navigation hook
export function useKeyboardNavigation() {
  const [navigationMode, setNavigationMode] = useState<'tab' | 'arrow'>('tab');
  const [currentFocusIndex, setCurrentFocusIndex] = useState(0);
  const focusableElementsRef = useRef<HTMLElement[]>([]);

  const registerFocusableElement = useCallback((element: HTMLElement) => {
    if (!focusableElementsRef.current.includes(element)) {
      focusableElementsRef.current.push(element);
    }
  }, []);

  const unregisterFocusableElement = useCallback((element: HTMLElement) => {
    const index = focusableElementsRef.current.indexOf(element);
    if (index > -1) {
      focusableElementsRef.current.splice(index, 1);
    }
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const elements = focusableElementsRef.current;
    const currentIndex = elements.indexOf(document.activeElement as HTMLElement);

    switch (event.key) {
      case 'Tab':
        // Let browser handle default tab behavior
        break;
      
      case 'ArrowUp':
      case 'ArrowDown':
      case 'ArrowLeft':
      case 'ArrowRight':
        if (navigationMode === 'arrow') {
          event.preventDefault();
          
          let nextIndex = currentIndex;
          
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % elements.length;
          } else {
            nextIndex = currentIndex === 0 ? elements.length - 1 : currentIndex - 1;
          }
          
          if (elements[nextIndex]) {
            elements[nextIndex].focus();
            setCurrentFocusIndex(nextIndex);
          }
        }
        break;
      
      case 'Enter':
      case ' ':
        // Let the focused element handle the action
        break;
      
      case 'Escape':
        // Return to first focusable element
        if (elements.length > 0) {
          elements[0].focus();
          setCurrentFocusIndex(0);
        }
        break;
    }
  }, [navigationMode]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return {
    navigationMode,
    setNavigationMode,
    currentFocusIndex,
    registerFocusableElement,
    unregisterFocusableElement,
  };
}

// ARIA label utilities
export function useAriaLabels() {
  const generateAriaLabel = useCallback((
    element: string,
    action?: string,
    description?: string
  ) => {
    let label = element;
    
    if (action) {
      label += `, ${action}`;
    }
    
    if (description) {
      label += `, ${description}`;
    }
    
    return label;
  }, []);

  const generateAriaDescribedBy = useCallback((...descriptions: (string | undefined)[]) => {
    return descriptions.filter(Boolean).join(' ');
  }, []);

  const generateAriaLabelledBy = useCallback((...labels: (string | undefined)[]) => {
    return labels.filter(Boolean).join(' ');
  }, []);

  return {
    generateAriaLabel,
    generateAriaDescribedBy,
    generateAriaLabelledBy,
  };
}

// Focus management hook
export function useFocusManagement() {
  const focusHistoryRef = useRef<HTMLElement[]>([]);
  const trapFocusRef = useRef<boolean>(false);

  const saveFocus = useCallback(() => {
    const activeElement = document.activeElement as HTMLElement;
    if (activeElement && activeElement !== document.body) {
      focusHistoryRef.current.push(activeElement);
      // Keep only last 10 focused elements
      if (focusHistoryRef.current.length > 10) {
        focusHistoryRef.current.shift();
      }
    }
  }, []);

  const restoreFocus = useCallback(() => {
    const lastFocused = focusHistoryRef.current.pop();
    if (lastFocused) {
      lastFocused.focus();
    }
  }, []);

  const trapFocus = useCallback((container: HTMLElement) => {
    trapFocusRef.current = true;
    
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;
    
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (!trapFocusRef.current) return;
      
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);
    firstElement.focus();

    return () => {
      trapFocusRef.current = false;
      container.removeEventListener('keydown', handleTabKey);
    };
  }, []);

  return {
    saveFocus,
    restoreFocus,
    trapFocus,
  };
}

// Screen reader announcements
export function useScreenReader() {
  const announcementRef = useRef<HTMLDivElement | null>(null);

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (!announcementRef.current) {
      announcementRef.current = document.createElement('div');
      announcementRef.current.setAttribute('aria-live', priority);
      announcementRef.current.setAttribute('aria-atomic', 'true');
      announcementRef.current.className = 'sr-only';
      document.body.appendChild(announcementRef.current);
    }

    // Clear previous announcement
    announcementRef.current.textContent = '';
    
    // Set new announcement
    setTimeout(() => {
      if (announcementRef.current) {
        announcementRef.current.textContent = message;
      }
    }, 100);
  }, []);

  const announceChange = useCallback((element: string, change: string) => {
    announce(`${element} ${change}`);
  }, [announce]);

  const announceNavigation = useCallback((destination: string) => {
    announce(`Navigated to ${destination}`);
  }, [announce]);

  const announceError = useCallback((error: string) => {
    announce(`Error: ${error}`, 'assertive');
  }, [announce]);

  const announceSuccess = useCallback((message: string) => {
    announce(`Success: ${message}`, 'assertive');
  }, [announce]);

  return {
    announce,
    announceChange,
    announceNavigation,
    announceError,
    announceSuccess,
  };
}

// Color contrast checker
export function useColorContrast() {
  const getContrastRatio = useCallback((color1: string, color2: string): number => {
    // Simple contrast ratio calculation (in production, use a proper library)
    const getLuminance = (color: string): number => {
      // Convert hex to RGB
      const hex = color.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16) / 255;
      const g = parseInt(hex.substr(2, 2), 16) / 255;
      const b = parseInt(hex.substr(4, 2), 16) / 255;
      
      // Calculate luminance
      const rsRGB = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
      const gsRGB = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
      const bsRGB = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);
      
      return 0.2126 * rsRGB + 0.7152 * gsRGB + 0.0722 * bsRGB;
    };

    const lum1 = getLuminance(color1);
    const lum2 = getLuminance(color2);
    
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    
    return (brightest + 0.05) / (darkest + 0.05);
  }, []);

  const checkContrast = useCallback((foreground: string, background: string, level: 'AA' | 'AAA' = 'AA') => {
    const ratio = getContrastRatio(foreground, background);
    const threshold = level === 'AAA' ? 7 : 4.5;
    
    return {
      ratio,
      passes: ratio >= threshold,
      level,
    };
  }, [getContrastRatio]);

  return {
    getContrastRatio,
    checkContrast,
  };
}
