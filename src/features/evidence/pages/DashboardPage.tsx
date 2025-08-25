import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FileText, 
  Search, 
  History, 
  Upload, 
  CheckCircle, 
  Clock, 
  Users,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { 
  SecurityIcon, 
  SpeedIcon, 
  PrivacyIcon, 
  AccessibilityIcon,
  VerifyIcon,
  UploadCloudIcon,
  StatsIcon
} from '@/components/icons/CustomIcons';
import { evidenceService } from '../services/evidenceMock';
import { Evidence } from '@/types';
import { formatFileSize } from '../utils/file';

export function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [recentEvidences, setRecentEvidences] = useState<Evidence[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0,
    verified: 0,
    totalSize: 0
  });

  useEffect(() => {
    const loadData = async () => {
      const evidences = await evidenceService.getAll();
      setRecentEvidences(evidences.slice(0, 3));
      
      const now = new Date();
      const thisMonth = evidences.filter(e => {
        const evidenceDate = new Date(e.createdAt);
        return evidenceDate.getMonth() === now.getMonth() && 
               evidenceDate.getFullYear() === now.getFullYear();
      });
      
      setStats({
        total: evidences.length,
        thisMonth: thisMonth.length,
        verified: evidences.length, // All are verified in this mock
        totalSize: evidences.reduce((acc, e) => acc + e.size, 0)
      });
    };
    
    loadData();
  }, []);

  const features = [
    {
      title: t('dashboard.features.security.title'),
      description: t('dashboard.features.security.description'),
      color: 'primary'
    },
    {
      title: t('dashboard.features.speed.title'),
      description: t('dashboard.features.speed.description'),
      color: 'success'
    },
    {
      title: t('dashboard.features.privacy.title'),
      description: t('dashboard.features.privacy.description'),
      color: 'purple'
    },
    {
      title: t('dashboard.features.accessibility.title'),
      description: t('dashboard.features.accessibility.description'),
      color: 'orange'
    }
  ];

  const quickActions = [
    {
      icon: Upload,
      title: 'Nueva Evidencia',
      description: 'Sube y certifica un nuevo documento o archivo',
      href: '/evidence/new',
      color: 'from-primary-500 to-primary-600',
      featured: true
    },
    {
      icon: Search,
      title: 'Verificar',
      description: 'Verifica la autenticidad de una evidencia existente',
      href: '/verify',
      color: 'from-emerald-500 to-green-600'
    },
    {
      icon: History,
      title: 'Historial',
      description: 'Consulta todas tus evidencias certificadas',
      href: '/evidence/history',
      color: 'from-indigo-500 to-purple-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center space-y-8">
            {/* Main Title */}
            <div className="space-y-4 fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full text-primary-600 dark:text-primary-400 text-sm font-medium bounce-in">
                <SecurityIcon size={16} />
                Seguridad Garantizada
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold scale-in">
                <span className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent">
                  Certificación Digital
                </span>
                <br />
                <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 bg-clip-text text-transparent">
                  de Evidencias
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed fade-in-up" style={{ animationDelay: '0.3s' }}>
                Protege la integridad de tus documentos con tecnología blockchain y certificación criptográfica avanzada
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center fade-in-up" style={{ animationDelay: '0.5s' }}>
              <button
                onClick={() => navigate('/evidence/new')}
                className="group relative px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all duration-300 hover-lift overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-primary-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center gap-2">
                  <UploadCloudIcon size={20} />
                  Subir Evidencia
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
              
              <button
                onClick={() => navigate('/verify')}
                className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-300 hover:scale-105 backdrop-blur-sm"
              >
                Verificar Evidencia
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center space-y-2 fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="text-3xl md:text-4xl font-bold text-primary-600 pulse-glow">{stats.total}</div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">Total de Evidencias</div>
            </div>
            <div className="text-center space-y-2 fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="text-3xl md:text-4xl font-bold text-emerald-600 pulse-glow">{stats.verified}</div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">Verificadas</div>
            </div>
            <div className="text-center space-y-2 fade-in-up" style={{ animationDelay: '0.3s' }}>
              <div className="text-3xl md:text-4xl font-bold text-indigo-600 pulse-glow">{stats.thisMonth}</div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">Este Mes</div>
            </div>
            <div className="text-center space-y-2 fade-in-up" style={{ animationDelay: '0.4s' }}>
              <div className="text-3xl md:text-4xl font-bold text-purple-600 pulse-glow">{formatFileSize(stats.totalSize)}</div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">Tamaño Total</div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 fade-in-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Acciones Rápidas
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Comienza rápidamente con estas opciones principales
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={() => navigate(action.href)}
                  className={`group relative p-8 rounded-2xl transition-all duration-300 hover-lift fade-in-up ${
                    action.featured 
                      ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-xl shadow-primary-500/25 hover:shadow-2xl hover:shadow-primary-500/30' 
                      : 'glass-effect hover:shadow-xl'
                  }`}
                  style={{ animationDelay: `${0.1 + index * 0.1}s` }}
                >
                  <div className="space-y-4">
                    <div className={`inline-flex p-4 rounded-xl ${
                      action.featured 
                        ? 'bg-white/20' 
                        : `bg-gradient-to-r ${action.color} text-white`
                    }`}>
                      <Icon size={32} />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className={`text-xl font-bold ${
                        action.featured 
                          ? 'text-white' 
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        {action.title}
                      </h3>
                      <p className={`${
                        action.featured 
                          ? 'text-white/80' 
                          : 'text-gray-600 dark:text-gray-300'
                      }`}>
                        {action.description}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <span>Comenzar</span>
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 fade-in-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Características Principales
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Descubre por qué somos la mejor opción para certificar tus evidencias
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const IconComponent = index === 0 ? SecurityIcon : index === 1 ? SpeedIcon : index === 2 ? PrivacyIcon : AccessibilityIcon;
              return (
                <div key={index} className="group text-center space-y-4 p-6 rounded-xl hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-300 fade-in-up hover-lift" style={{ animationDelay: `${0.1 + index * 0.1}s` }}>
                  <div className={`inline-flex p-4 rounded-xl bg-gradient-to-r from-${feature.color}-500 to-${feature.color}-600 text-white shadow-lg group-hover:scale-110 transition-transform duration-300 rotate-in`}>
                    <IconComponent size={32} />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Evidence */}
      {recentEvidences.length > 0 && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8 fade-in-up">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                Evidencias Recientes
              </h2>
              <button
                onClick={() => navigate('/evidence/history')}
                className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2 transition-colors hover-glow"
              >
                Ver Todas
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {recentEvidences.map((evidence, index) => (
                <div
                  key={evidence.id}
                  className="glass-effect p-6 rounded-xl hover:shadow-lg transition-all duration-300 cursor-pointer hover-lift fade-in-up"
                  style={{ animationDelay: `${0.1 + index * 0.1}s` }}
                  onClick={() => navigate(`/evidence/${evidence.id}`)}
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg bounce-in">
                        <FileText size={20} className="text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 dark:text-white truncate">
                          {evidence.filename}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatFileSize(evidence.size)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                      <CheckCircle size={16} className="pulse-glow" />
                      Verificada
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}