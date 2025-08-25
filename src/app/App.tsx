import { BrowserRouter } from 'react-router-dom';
import { Moon, Sun, Globe, Shield, FileText, History, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { I18nProvider, useI18nContext } from './providers/I18nProvider';
import { ThemeProvider, useTheme } from './providers/ThemeProvider';
import { ToastProvider } from '../components/Toast';
import { AppRoutes } from './routes';
import { clsx } from 'clsx';

function Navigation() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { currentLanguage, changeLanguage } = useI18nContext();

  return (
    <nav className="relative bg-gradient-to-r from-white via-gray-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-b border-gray-200/50 dark:border-gray-700/50 print:hidden backdrop-blur-sm fade-in-down">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 via-transparent to-primary-500/5 dark:from-primary-400/10 dark:via-transparent dark:to-primary-400/10"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 group fade-in-left">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl blur-lg opacity-20 group-hover:opacity-30 transition-opacity"></div>
                <div className="relative bg-gradient-to-r from-primary-500 to-primary-600 p-2 rounded-xl shadow-lg hover-glow">
                  <Shield className="h-8 w-8 text-white" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent">
                  Evidence Notary
                </span>
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium tracking-wide">
                  Digital Evidence Platform
                </div>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-2 fade-in-up" style={{ animationDelay: '0.2s' }}>
              <NavLink href="/" icon={Shield}>
                {t('nav.dashboard')}
              </NavLink>
              <NavLink href="/evidence/new" icon={FileText}>
                {t('nav.newEvidence')}
              </NavLink>
              <NavLink href="/evidence/history" icon={History}>
                {t('nav.history')}
              </NavLink>
              <NavLink href="/verify" icon={Search}>
                {t('nav.verify')}
              </NavLink>
            </div>
          </div>

          <div className="flex items-center gap-2 fade-in-right" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => changeLanguage(currentLanguage === 'es' ? 'en' : 'es')}
              className="relative p-3 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white/80 dark:hover:bg-gray-800/80 rounded-xl transition-all duration-200 hover:shadow-lg hover:scale-105 backdrop-blur-sm border border-transparent hover:border-primary-200 dark:hover:border-primary-800 hover-scale"
              title={t('language.toggle')}
            >
              <Globe size={20} />
            </button>
            
            <button
              onClick={toggleTheme}
              className="relative p-3 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white/80 dark:hover:bg-gray-800/80 rounded-xl transition-all duration-200 hover:shadow-lg hover:scale-105 backdrop-blur-sm border border-transparent hover:border-primary-200 dark:hover:border-primary-800 hover-glow"
              title={t('theme.toggle')}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ 
  href, 
  icon: Icon, 
  children 
}: { 
  href: string; 
  icon: typeof FileText; 
  children: React.ReactNode; 
}) {
  const isActive = window.location.pathname === href;
  
  return (
    <a
      href={href}
      className={clsx(
        'relative inline-flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 group overflow-hidden hover-lift',
        isActive
          ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25 scale-105 pulse-glow'
          : 'text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white/60 dark:hover:bg-gray-800/60 hover:shadow-md hover:scale-105 backdrop-blur-sm border border-transparent hover:border-primary-200/50 dark:hover:border-primary-800/50 hover-glow'
      )}
    >
      {/* Background gradient for hover effect */}
      {!isActive && (
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-primary-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
      )}
      
      <div className="relative z-10 flex items-center gap-3">
        <Icon size={18} className={isActive ? 'drop-shadow-sm' : ''} />
        <span className="relative">
          {children}
          {isActive && (
            <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-white/30 rounded-full"></div>
          )}
        </span>
      </div>
    </a>
  );
}





function AppContent() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 print:bg-white">
        <Navigation />
        <main className="print:p-0">
          <AppRoutes />
        </main>
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}