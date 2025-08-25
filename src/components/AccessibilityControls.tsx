import { useState, useEffect } from 'react';
import { Type, Contrast, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface AccessibilityControlsProps {
  className?: string;
}

export function AccessibilityControls({ className = '' }: AccessibilityControlsProps) {
  const { t } = useTranslation();
  const [fontSize, setFontSize] = useState(16);
  const [highContrast, setHighContrast] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const savedFontSize = localStorage.getItem('accessibility-font-size');
    const savedContrast = localStorage.getItem('accessibility-high-contrast');
    const savedScreenReader = localStorage.getItem('accessibility-screen-reader');

    if (savedFontSize) {
      const size = parseInt(savedFontSize);
      setFontSize(size);
      document.documentElement.style.fontSize = `${size}px`;
    }

    if (savedContrast === 'true') {
      setHighContrast(true);
      document.documentElement.classList.add('high-contrast');
    }

    if (savedScreenReader === 'true') {
      setScreenReader(true);
    }
  }, []);

  const handleFontSizeChange = (newSize: number) => {
    setFontSize(newSize);
    document.documentElement.style.fontSize = `${newSize}px`;
    localStorage.setItem('accessibility-font-size', newSize.toString());
  };

  const toggleHighContrast = () => {
    const newContrast = !highContrast;
    setHighContrast(newContrast);
    
    if (newContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
    
    localStorage.setItem('accessibility-high-contrast', newContrast.toString());
  };

  const toggleScreenReader = () => {
    const newScreenReader = !screenReader;
    setScreenReader(newScreenReader);
    localStorage.setItem('accessibility-screen-reader', newScreenReader.toString());

    if (newScreenReader) {
      announceToScreenReader(t('accessibility.screenReaderEnabled'));
    }
  };

  const announceToScreenReader = (message: string) => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  };

  const resetAccessibility = () => {
    setFontSize(16);
    setHighContrast(false);
    setScreenReader(false);
    
    document.documentElement.style.fontSize = '16px';
    document.documentElement.classList.remove('high-contrast');
    
    localStorage.removeItem('accessibility-font-size');
    localStorage.removeItem('accessibility-high-contrast');
    localStorage.removeItem('accessibility-screen-reader');
    
    announceToScreenReader(t('accessibility.settingsReset'));
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors"
        aria-label={t('accessibility.controls')}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <Type size={20} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div
            className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20 p-4"
            role="menu"
            aria-labelledby="accessibility-menu"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 
                id="accessibility-menu"
                className="font-semibold text-gray-900 dark:text-white"
              >
                {t('accessibility.controls')}
              </h3>
              <button
                onClick={resetAccessibility}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                {t('accessibility.reset')}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('accessibility.fontSize')}
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleFontSizeChange(Math.max(12, fontSize - 2))}
                    disabled={fontSize <= 12}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-600"
                    aria-label={t('accessibility.decreaseFontSize')}
                  >
                    A-
                  </button>
                  <span className="text-sm text-gray-600 dark:text-gray-400 min-w-[3rem] text-center">
                    {fontSize}px
                  </span>
                  <button
                    onClick={() => handleFontSizeChange(Math.min(24, fontSize + 2))}
                    disabled={fontSize >= 24}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-600"
                    aria-label={t('accessibility.increaseFontSize')}
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Contrast size={16} className="text-gray-600 dark:text-gray-400" />
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('accessibility.highContrast')}
                  </label>
                </div>
                <button
                  onClick={toggleHighContrast}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                    highContrast ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                  role="switch"
                  aria-checked={highContrast}
                  aria-labelledby="high-contrast-label"
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      highContrast ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {screenReader ? (
                    <Volume2 size={16} className="text-gray-600 dark:text-gray-400" />
                  ) : (
                    <VolumeX size={16} className="text-gray-600 dark:text-gray-400" />
                  )}
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('accessibility.screenReader')}
                  </label>
                </div>
                <button
                  onClick={toggleScreenReader}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                    screenReader ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                  role="switch"
                  aria-checked={screenReader}
                  aria-labelledby="screen-reader-label"
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      screenReader ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('accessibility.keyboardNavigation')}
                </p>
                <div className="mt-1 text-xs text-gray-400 dark:text-gray-500 space-y-1">
                  <div>Tab: {t('accessibility.navigateElements')}</div>
                  <div>Enter/Space: {t('accessibility.activateElement')}</div>
                  <div>Escape: {t('accessibility.closeDialog')}</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <style jsx global>{`
        .high-contrast {
          --primary-600: #000000;
          --primary-700: #000000;
          --primary-800: #000000;
          --primary-100: #ffffff;
          --primary-200: #ffffff;
          --gray-50: #ffffff;
          --gray-100: #ffffff;
          --gray-200: #ffffff;
          --gray-900: #000000;
          --gray-800: #000000;
          --gray-700: #000000;
        }
        
        .high-contrast * {
          border-color: #000000 !important;
        }
        
        .high-contrast .bg-white {
          background-color: #ffffff !important;
          color: #000000 !important;
        }
        
        .high-contrast .bg-gray-50,
        .high-contrast .bg-gray-100 {
          background-color: #ffffff !important;
          color: #000000 !important;
        }
        
        .high-contrast .text-gray-600,
        .high-contrast .text-gray-700,
        .high-contrast .text-gray-800,
        .high-contrast .text-gray-900 {
          color: #000000 !important;
        }
        
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </div>
  );
}