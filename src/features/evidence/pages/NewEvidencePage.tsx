import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DropzoneUploader } from '@/components/DropzoneUploader';
import { HashPreview } from '@/components/HashPreview';
import { MetadataForm } from '@/components/MetadataForm';
import { ResultBadge } from '@/components/ResultBadge';
import { useHashFile } from '../hooks/useHashFile';
import { evidenceService } from '../services/evidenceMock';
import { MetadataFormData } from '../schemas/evidence';
import { NotarizationState } from '@/types';
import { 
  FileText, 
  Shield, 
  Upload,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Info,
  Clock,
  Lock,
  Zap,
  Database,
  Eye,
  Download
} from 'lucide-react';

export function NewEvidencePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [state, setState] = useState<NotarizationState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);

  const { 
    isHashing, 
    progress, 
    result: hashResult, 
    error: hashError, 
    hashFile, 
    reset: resetHash 
  } = useHashFile();

  const handleFileSelect = (file: File) => {
    setError(null);
    setDuplicateId(null);
    setState('hashing');
    hashFile(file);
  };

  const handleMetadataSubmit = async (metadata: MetadataFormData) => {
    if (!hashResult) return;

    setState('submitting');
    setError(null);

    try {
      const evidence = await evidenceService.register({
        hash: hashResult.hash,
        filename: hashResult.filename,
        size: hashResult.size,
        mime: hashResult.mime,
        ...metadata,
      });

      setState('success');
      navigate(`/evidence/${evidence.id}`);
    } catch (err) {
      if (err instanceof Error) {
        if (err.message.includes('Duplicate hash')) {
          setDuplicateId('existing-id'); // In a real app, this would come from the error
          setError(t('duplicate.message'));
        } else {
          setError(err.message);
        }
      } else {
        setError('An unexpected error occurred');
      }
      setState('error');
    }
  };

  const handleReset = () => {
    resetHash();
    setState('idle');
    setError(null);
    setDuplicateId(null);
  };

  const showMetadataForm = hashResult && !isHashing && state !== 'submitting';

  const getStateColor = () => {
    switch (state) {
      case 'hashing': return 'text-blue-600 dark:text-blue-400';
      case 'submitting': return 'text-amber-600 dark:text-amber-400';
      case 'success': return 'text-green-600 dark:text-green-400';
      case 'error': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getStateIcon = () => {
    switch (state) {
      case 'hashing': return <Upload className="h-5 w-5" />;
      case 'submitting': return <FileText className="h-5 w-5" />;
      case 'success': return <CheckCircle className="h-5 w-5" />;
      case 'error': return <AlertTriangle className="h-5 w-5" />;
      default: return <Shield className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/5 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 py-8">
        {/* Enhanced Header */}
        <div className="mb-12 text-center fade-in-up">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl shadow-lg shadow-primary-500/25 bounce-in">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 scale-in">
            <span className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent">
              Nueva Evidencia
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed fade-in-up" style={{ animationDelay: '0.2s' }}>
            Sube un archivo para calcular su hash SHA-256 y crear un certificado de evidencia digital con prueba criptográfica de integridad.
          </p>
          
          {/* Enhanced Status Indicator */}
          <div className={`inline-flex items-center gap-3 mt-6 px-6 py-3 rounded-2xl glass-effect border-2 transition-all duration-300 hover-lift fade-in-up ${getStateColor()}`} style={{ animationDelay: '0.4s' }}>
            <div className="relative">
              {getStateIcon()}
              {(state === 'hashing' || state === 'submitting') && (
                <div className="absolute -inset-1 bg-current opacity-20 rounded-full animate-ping"></div>
              )}
            </div>
            <span className="font-semibold text-lg">
              {state === 'idle' && 'Listo para subir archivo'}
              {state === 'hashing' && 'Procesando archivo...'}
              {state === 'submitting' && 'Creando certificado...'}
              {state === 'success' && '¡Certificado creado!'}
              {state === 'error' && 'Error detectado'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
            {/* Enhanced File Upload Section */}
            <div className="glass-card rounded-3xl shadow-elevated border border-white/20 dark:border-gray-700/50 overflow-hidden fade-in-left">
              <div className="bg-gradient-to-r from-primary-500/10 to-primary-600/10 p-1">
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl p-8">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-lg">
                      <Upload className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Subir Archivo
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        Arrastra y suelta o selecciona tu archivo
                      </p>
                    </div>
                  </div>
                  <DropzoneUploader
                    onFileSelect={handleFileSelect}
                    disabled={isHashing || state === 'submitting'}
                  />
                </div>
              </div>
            </div>

            {/* Enhanced Hash Calculation Section */}
            <div className="glass-card rounded-3xl shadow-elevated border border-white/20 dark:border-gray-700/50 overflow-hidden fade-in-left" style={{ animationDelay: '0.2s' }}>
              <div className="bg-gradient-to-r from-emerald-500/10 to-green-600/10 p-1">
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl p-8">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-gradient-to-r from-emerald-500 to-green-600 rounded-xl shadow-lg">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Cálculo de Hash
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        Generación de huella digital SHA-256
                      </p>
                    </div>
                  </div>
                  <HashPreview
                    isHashing={isHashing}
                    progress={progress}
                    result={hashResult}
                    error={hashError}
                    onReset={handleReset}
                  />
                </div>
              </div>
            </div>

            {/* Enhanced Error Display */}
            {error && (
              <div className="glass-card rounded-3xl shadow-elevated border border-red-200/50 dark:border-red-800/50 overflow-hidden fade-in-up">
                <div className="bg-gradient-to-r from-red-500/10 to-red-600/10 p-1">
                  <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl p-8">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-3 bg-gradient-to-r from-red-500 to-red-600 rounded-xl shadow-lg pulse-glow">
                        <AlertTriangle className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-red-900 dark:text-red-200">
                          Error Detectado
                        </h3>
                        <p className="text-red-700 dark:text-red-300">
                          Se ha producido un problema durante el proceso
                        </p>
                      </div>
                    </div>
                    <ResultBadge type="error" message={error} />
                    {duplicateId && (
                      <div className="mt-8 text-center">
                        <button
                          onClick={() => navigate(`/evidence/${duplicateId}`)}
                          className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:shadow-xl hover:shadow-red-500/25 transition-all duration-300 font-semibold hover-lift"
                        >
                          <Eye className="h-5 w-5" />
                          Ver Evidencia Existente
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8">
            {/* Enhanced Process Overview */}
            <div className="glass-card rounded-3xl shadow-elevated border border-white/20 dark:border-gray-700/50 p-8 fade-in-right">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg">
                  <Info className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Proceso de Certificación
                </h3>
              </div>
              <div className="space-y-4">
                <div className={`group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 hover-lift ${
                  state === 'idle' || isHashing ? 'glass-effect shadow-soft' : 'bg-gray-50/50 dark:bg-gray-700/50'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    state === 'idle' || isHashing ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg scale-110' : 'bg-gray-400 text-white'
                  }`}>
                    1
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold text-gray-900 dark:text-white block">Subir Archivo</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Selecciona el documento a certificar</span>
                  </div>
                  <Upload className={`h-5 w-5 transition-colors ${
                    state === 'idle' || isHashing ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'
                  }`} />
                </div>
                
                <div className={`group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 hover-lift ${
                  hashResult ? 'glass-effect shadow-soft' : 'bg-gray-50/50 dark:bg-gray-700/50'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    hashResult ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg scale-110' : 'bg-gray-400 text-white'
                  }`}>
                    2
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold text-gray-900 dark:text-white block">Calcular Hash</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Generar huella digital SHA-256</span>
                  </div>
                  <Zap className={`h-5 w-5 transition-colors ${
                    hashResult ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'
                  }`} />
                </div>

                <div className={`group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 hover-lift ${
                  showMetadataForm ? 'glass-effect shadow-soft' : 'bg-gray-50/50 dark:bg-gray-700/50'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    showMetadataForm ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg scale-110' : 'bg-gray-400 text-white'
                  }`}>
                    3
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold text-gray-900 dark:text-white block">Añadir Metadatos</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Completar información adicional</span>
                  </div>
                  <FileText className={`h-5 w-5 transition-colors ${
                    showMetadataForm ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'
                  }`} />
                </div>

                <div className={`group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 hover-lift ${
                  state === 'success' ? 'glass-effect shadow-soft' : 'bg-gray-50/50 dark:bg-gray-700/50'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    state === 'success' ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg scale-110 pulse-glow' : 'bg-gray-400 text-white'
                  }`}>
                    4
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold text-gray-900 dark:text-white block">Crear Certificado</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Generar evidencia digital</span>
                  </div>
                  <CheckCircle className={`h-5 w-5 transition-colors ${
                    state === 'success' ? 'text-green-600 dark:text-green-400' : 'text-gray-400'
                  }`} />
                </div>
              </div>
            </div>

            {/* Enhanced Metadata Form */}
            {showMetadataForm && (
              <div className="glass-card rounded-3xl shadow-elevated border border-white/20 dark:border-gray-700/50 overflow-hidden fade-in-right" style={{ animationDelay: '0.2s' }}>
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-1">
                  <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-3xl px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        <Shield className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white">
                          Certificar Evidencia
                        </h2>
                        <p className="text-primary-100 mt-1">
                          Completa los metadatos para generar tu certificado digital
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-8">
                  <MetadataForm
                    onSubmit={handleMetadataSubmit}
                    isSubmitting={state === 'submitting'}
                  />
                </div>
              </div>
            )}

            {/* Enhanced Security Features */}
            <div className="glass-card rounded-3xl shadow-elevated border border-white/20 dark:border-gray-700/50 overflow-hidden fade-in-right" style={{ animationDelay: '0.4s' }}>
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-1">
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 text-white">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                      <Lock className="h-6 w-6 text-emerald-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Características de Seguridad</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors group">
                      <div className="p-2 bg-emerald-500/20 rounded-lg group-hover:bg-emerald-500/30 transition-colors">
                        <Zap className="h-5 w-5 text-emerald-400" />
                      </div>
                      <div>
                        <span className="font-semibold block">Hash Criptográfico SHA-256</span>
                        <span className="text-sm text-gray-300">Algoritmo de hash seguro estándar de la industria</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors group">
                      <div className="p-2 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                        <Clock className="h-5 w-5 text-blue-400" />
                      </div>
                      <div>
                        <span className="font-semibold block">Marcas de Tiempo Inmutables</span>
                        <span className="text-sm text-gray-300">Registro temporal que no puede ser alterado</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors group">
                      <div className="p-2 bg-purple-500/20 rounded-lg group-hover:bg-purple-500/30 transition-colors">
                        <Database className="h-5 w-5 text-purple-400" />
                      </div>
                      <div>
                        <span className="font-semibold block">Certificados Blockchain</span>
                        <span className="text-sm text-gray-300">Compatible con tecnología de cadena de bloques</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors group">
                      <div className="p-2 bg-orange-500/20 rounded-lg group-hover:bg-orange-500/30 transition-colors">
                        <Shield className="h-5 w-5 text-orange-400" />
                      </div>
                      <div>
                        <span className="font-semibold block">Evidencia Forense</span>
                        <span className="text-sm text-gray-300">Calidad profesional para uso legal</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Additional Info Section */}
                  <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="h-4 w-4 text-blue-400" />
                      <span className="font-semibold text-blue-400">Información Adicional</span>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      Todos los certificados generados incluyen metadatos completos, verificación de integridad y son compatibles con estándares internacionales de evidencia digital.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="glass-card rounded-3xl shadow-elevated border border-white/20 dark:border-gray-700/50 p-6 fade-in-right" style={{ animationDelay: '0.6s' }}>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Acciones Rápidas</h4>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/evidence/history')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-indigo-500/10 to-purple-600/10 hover:from-indigo-500/20 hover:to-purple-600/20 transition-all duration-300 text-left group hover-lift"
                >
                  <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white block">Ver Historial</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Consultar evidencias anteriores</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:translate-x-1 transition-transform ml-auto" />
                </button>
                
                <button
                  onClick={() => navigate('/verify')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-emerald-500/10 to-green-600/10 hover:from-emerald-500/20 hover:to-green-600/20 transition-all duration-300 text-left group hover-lift"
                >
                  <Eye className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white block">Verificar Evidencia</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Comprobar autenticidad</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:translate-x-1 transition-transform ml-auto" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}