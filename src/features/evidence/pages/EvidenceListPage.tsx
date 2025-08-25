import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Download, 
  Search, 
  Filter, 
  Calendar,
  FileText,
  Shield,
  BarChart3,
  RefreshCcw,
  Database,
  Clock,
  CheckCircle,
  AlertTriangle,
  Eye,
  Trash2,
  Tag,
  Archive,
  MoreHorizontal,
  X,
  ChevronDown,
  Grid,
  List,
  Settings,
  Hash,
  Wifi,
  WifiOff,
  RotateCcw,
  CheckSquare,
  Square
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SearchBar } from '@/components/SearchBar';
import { EvidenceTable } from '@/components/EvidenceTable';
import { Skeleton } from '@/components/Skeleton';
import { evidenceService } from '../services/evidenceMock';
import { exportEvidenceToCSV, exportEvidenceToPDF, exportEvidenceToJSON, exportEvidenceToXML } from '../utils/export';
import { Evidence } from '@/types';
import { EvidencePreview } from '../components/EvidencePreview';
import { DateRangePicker } from '../components/DateRangePicker';
import { VirtualizedEvidenceTable } from '../components/VirtualizedEvidenceTable';
import { FilterPresets } from '../components/FilterPresets';
import { BulkActions } from '../components/BulkActions';

interface DateRange {
  from: Date | null;
  to: Date | null;
}

interface AdvancedFilters {
  fileTypes: string[];
  sizeRange: { min: number; max: number };
  dateRange: DateRange;
  validationStatus: 'all' | 'verified' | 'pending' | 'failed';
  hasTag: boolean | null;
}

interface FilterPreset {
  id: string;
  name: string;
  filters: AdvancedFilters;
}

type ViewMode = 'table' | 'grid' | 'timeline';
type ExportFormat = 'csv' | 'pdf' | 'json' | 'xml';

export function EvidenceListPage() {
  const { t } = useTranslation();
  const [evidences, setEvidences] = useState<Evidence[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'size'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedEvidences, setSelectedEvidences] = useState<Set<string>>(new Set());
  const [bulkActionMode, setBulkActionMode] = useState(false);
  const [previewEvidence, setPreviewEvidence] = useState<Evidence | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [isRegex, setIsRegex] = useState(false);
  const [useVirtualScrolling, setUseVirtualScrolling] = useState(false);
  const [filterPresets, setFilterPresets] = useState<FilterPreset[]>([]);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [retryCount, setRetryCount] = useState(0);
  const debouncedSearchRef = useRef<NodeJS.Timeout | null>(null);
  
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>({
    fileTypes: [],
    sizeRange: { min: 0, max: Infinity },
    dateRange: { from: null, to: null },
    validationStatus: 'all',
    hasTag: null
  });

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setRetryCount(0);
      loadEvidences();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'a':
            if (bulkActionMode) {
              e.preventDefault();
              selectAllEvidences();
            }
            break;
          case 'f':
            e.preventDefault();
            document.querySelector<HTMLInputElement>('[data-search-input]')?.focus();
            break;
          case 'r':
            e.preventDefault();
            loadEvidences();
            break;
        }
      }
      if (e.key === 'Escape') {
        setBulkActionMode(false);
        setSelectedEvidences(new Set());
        setPreviewEvidence(null);
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [bulkActionMode]);

  // Debounced search
  const debouncedSearch = useCallback((query: string) => {
    if (debouncedSearchRef.current) {
      clearTimeout(debouncedSearchRef.current);
    }
    debouncedSearchRef.current = setTimeout(() => {
      setSearchQuery(query);
    }, 300);
  }, []);

  // Advanced filtering logic
  const applyAdvancedFilters = useCallback((evidenceList: Evidence[]) => {
    let filtered = [...evidenceList];

    // Text search
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      
      if (isRegex) {
        try {
          const regex = new RegExp(searchQuery, 'i');
          filtered = filtered.filter(evidence =>
            regex.test(evidence.filename) ||
            regex.test(evidence.hash) ||
            regex.test(evidence.title || '')
          );
        } catch {
          // Fallback to normal search if regex is invalid
          filtered = filtered.filter(evidence =>
            evidence.filename.toLowerCase().includes(query) ||
            evidence.hash.toLowerCase().includes(query) ||
            evidence.title?.toLowerCase().includes(query)
          );
        }
      } else {
        filtered = filtered.filter(evidence =>
          evidence.filename.toLowerCase().includes(query) ||
          evidence.hash.toLowerCase().includes(query) ||
          evidence.title?.toLowerCase().includes(query)
        );
      }
    }

    // Quick filters
    if (selectedFilter === 'recent') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      filtered = filtered.filter(evidence =>
        new Date(evidence.timestamp) > oneWeekAgo
      );
    } else if (selectedFilter === 'tagged') {
      filtered = filtered.filter(evidence => evidence.tag);
    }

    // File type filter
    if (advancedFilters.fileTypes.length > 0) {
      filtered = filtered.filter(evidence => {
        const extension = evidence.filename.split('.').pop()?.toLowerCase() || '';
        return advancedFilters.fileTypes.some(type => 
          type === extension || type === 'other' && !['pdf', 'doc', 'docx', 'txt', 'jpg', 'png', 'gif'].includes(extension)
        );
      });
    }

    // Size range filter
    if (advancedFilters.sizeRange.min > 0 || advancedFilters.sizeRange.max < Infinity) {
      filtered = filtered.filter(evidence =>
        evidence.size >= advancedFilters.sizeRange.min &&
        evidence.size <= advancedFilters.sizeRange.max
      );
    }

    // Date range filter
    if (advancedFilters.dateRange.from || advancedFilters.dateRange.to) {
      filtered = filtered.filter(evidence => {
        const evidenceDate = new Date(evidence.timestamp);
        const fromDate = advancedFilters.dateRange.from;
        const toDate = advancedFilters.dateRange.to;
        
        return (!fromDate || evidenceDate >= fromDate) &&
               (!toDate || evidenceDate <= toDate);
      });
    }

    // Validation status filter
    if (advancedFilters.validationStatus !== 'all') {
      filtered = filtered.filter(evidence => {
        const status = (evidence as any).validationStatus || 'pending';
        return status === advancedFilters.validationStatus;
      });
    }

    // Tag filter
    if (advancedFilters.hasTag !== null) {
      filtered = filtered.filter(evidence => {
        const hasTag = Boolean(evidence.tag);
        return hasTag === advancedFilters.hasTag;
      });
    }

    return filtered;
  }, [searchQuery, selectedFilter, advancedFilters, isRegex]);

  // Memoized filtered and sorted evidences
  const filteredEvidences = useMemo(() => {
    let filtered = applyAdvancedFilters(evidences);
    
    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return sortOrder === 'asc' 
            ? a.filename.localeCompare(b.filename)
            : b.filename.localeCompare(a.filename);
        case 'size':
          return sortOrder === 'asc' ? a.size - b.size : b.size - a.size;
        case 'date':
        default:
          return sortOrder === 'asc' 
            ? new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
            : new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      }
    });

    // Enable virtual scrolling for large datasets
    if (filtered.length > 1000 && !useVirtualScrolling) {
      setUseVirtualScrolling(true);
    }

    return filtered;
  }, [evidences, applyAdvancedFilters, sortBy, sortOrder]);

  const loadEvidences = async (retryAttempt = 0) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await evidenceService.list({
        page: 1,
        limit: 1000,
        sortBy,
        sortOrder
      });
      setEvidences(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load evidences';
      
      if (retryAttempt < 3 && isOnline) {
        setRetryCount(retryAttempt + 1);
        setTimeout(() => {
          loadEvidences(retryAttempt + 1);
        }, 1000 * Math.pow(2, retryAttempt));
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const selectAllEvidences = useCallback(() => {
    const allIds = new Set(filteredEvidences.map(e => e.id));
    setSelectedEvidences(allIds);
  }, [filteredEvidences]);

  const deselectAllEvidences = useCallback(() => {
    setSelectedEvidences(new Set());
  }, []);

  const toggleEvidenceSelection = useCallback((evidenceId: string) => {
    setSelectedEvidences(prev => {
      const newSet = new Set(prev);
      if (newSet.has(evidenceId)) {
        newSet.delete(evidenceId);
      } else {
        newSet.add(evidenceId);
      }
      return newSet;
    });
  }, []);

  const handleBulkDelete = useCallback(async () => {
    try {
      const promises = Array.from(selectedEvidences).map(id =>
        evidenceService.delete(id)
      );
      await Promise.all(promises);
      await loadEvidences();
      setSelectedEvidences(new Set());
      setBulkActionMode(false);
    } catch (err) {
      setError('Failed to delete selected evidences');
    }
  }, [selectedEvidences]);

  const handleBulkTag = useCallback(async (tag: string) => {
    try {
      const promises = Array.from(selectedEvidences).map(id =>
        evidenceService.updateTag(id, tag)
      );
      await Promise.all(promises);
      await loadEvidences();
      setSelectedEvidences(new Set());
    } catch (err) {
      setError('Failed to tag selected evidences');
    }
  }, [selectedEvidences]);

  const handleBulkExport = useCallback(async (format: ExportFormat) => {
    const selectedItems = filteredEvidences.filter(e => selectedEvidences.has(e.id));
    await handleExport(format, selectedItems);
  }, [selectedEvidences, filteredEvidences]);

  const handleExport = useCallback(async (format: ExportFormat = exportFormat, items: Evidence[] = filteredEvidences) => {
    try {
      setIsExporting(true);
      
      switch (format) {
        case 'csv':
          exportEvidenceToCSV(items);
          break;
        case 'pdf':
          exportEvidenceToPDF(items);
          break;
        case 'json':
          exportEvidenceToJSON(items);
          break;
        case 'xml':
          exportEvidenceToXML(items);
          break;
      }
    } catch (err) {
      setError('Export failed');
    } finally {
      setIsExporting(false);
    }
  }, [exportFormat, filteredEvidences]);

  const saveFilterPreset = useCallback((name: string) => {
    const newPreset: FilterPreset = {
      id: Date.now().toString(),
      name,
      filters: { ...advancedFilters }
    };
    setFilterPresets(prev => [...prev, newPreset]);
  }, [advancedFilters]);

  const loadFilterPreset = useCallback((preset: FilterPreset) => {
    setAdvancedFilters(preset.filters);
    setActivePreset(preset.id);
  }, []);

  const deleteFilterPreset = useCallback((presetId: string) => {
    setFilterPresets(prev => prev.filter(p => p.id !== presetId));
    if (activePreset === presetId) {
      setActivePreset(null);
    }
  }, [activePreset]);

  const handlePreview = useCallback((evidence: Evidence) => {
    setPreviewEvidence(evidence);
  }, []);

  const closePreview = useCallback(() => {
    setPreviewEvidence(null);
  }, []);

  const verifyEvidenceHash = useCallback(async (evidenceId: string) => {
    try {
      // Implementation for hash verification
      console.log('Verifying hash for evidence:', evidenceId);
    } catch (err) {
      setError('Hash verification failed');
    }
  }, []);

  // Load evidences on component mount
  useEffect(() => {
    loadEvidences();
  }, []);

  const handleExportCSV = () => {
    handleExport('csv');
  };

  const statistics = useMemo(() => {
    const total = evidences.length;
    const totalSize = evidences.reduce((acc, e) => acc + e.size, 0);
    const recentCount = evidences.filter(evidence => {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return new Date(evidence.timestamp) > oneWeekAgo;
    }).length;
    
    const taggedCount = evidences.filter(e => e.tag).length;
    const verifiedCount = evidences.filter(e => (e as any).validationStatus === 'verified').length;
    
    const fileTypes = evidences.reduce((acc, evidence) => {
      const extension = evidence.filename.split('.').pop()?.toLowerCase() || 'unknown';
      acc[extension] = (acc[extension] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      totalSize,
      recent: recentCount,
      tagged: taggedCount,
      verified: verifiedCount,
      fileTypes,
      averageSize: total > 0 ? Math.round(totalSize / total) : 0,
      oldestDate: evidences.length > 0 ? Math.min(...evidences.map(e => new Date(e.timestamp).getTime())) : null,
      newestDate: evidences.length > 0 ? Math.max(...evidences.map(e => new Date(e.timestamp).getTime())) : null
    };
  }, [evidences]);

  const ConnectionStatus = () => (
    <div className="flex items-center gap-2 text-sm">
      {isOnline ? (
        <Wifi className="h-4 w-4 text-green-500" />
      ) : (
        <WifiOff className="h-4 w-4 text-red-500" />
      )}
      {retryCount > 0 && (
        <span className="text-gray-500">Retrying... ({retryCount}/3)</span>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="p-4 space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  const getFileTypeIcon = (filename: string) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return <FileText className="h-4 w-4 text-red-500" />;
      case 'doc':
      case 'docx':
        return <FileText className="h-4 w-4 text-blue-500" />;
      case 'txt':
        return <FileText className="h-4 w-4 text-gray-500" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <FileType className="h-4 w-4 text-green-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-400" />;
    }
  };

  const getValidationStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'pending':
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Lista de Evidencias
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Gestiona y verifica todas tus evidencias digitales
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ConnectionStatus />
          <button
            onClick={() => handleExport()}
            disabled={isExporting || filteredEvidences.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
          >
            {isExporting ? (
              <RotateCcw className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {isExporting ? 'Exportando...' : 'Exportar'}
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{statistics.total}</p>
            </div>
            <Database className="h-8 w-8 text-primary-600" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tamaño Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatBytes(statistics.totalSize)}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Recientes</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{statistics.recent}</p>
            </div>
            <Clock className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Verificadas</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{statistics.verified}</p>
            </div>
            <Shield className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <SearchBar
                value={searchQuery}
                onChange={debouncedSearch}
                placeholder="Buscar por nombre, hash o título..."
                data-search-input
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <input
                  type="checkbox"
                  checked={isRegex}
                  onChange={(e) => setIsRegex(e.target.checked)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                RegEx
              </label>
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filtros:</span>
              {['all', 'recent', 'tagged'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    selectedFilter === filter
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600'
                  }`}
                >
                  {filter === 'all' && 'Todas'}
                  {filter === 'recent' && 'Recientes'}
                  {filter === 'tagged' && 'Etiquetadas'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                <Filter className="h-4 w-4" />
                Filtros Avanzados
                <ChevronDown className={`h-4 w-4 transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tipos de Archivo
                  </label>
                  <select
                    multiple
                    value={advancedFilters.fileTypes}
                    onChange={(e) => setAdvancedFilters(prev => ({
                      ...prev,
                      fileTypes: Array.from(e.target.selectedOptions, option => option.value)
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="pdf">PDF</option>
                    <option value="doc">DOC</option>
                    <option value="docx">DOCX</option>
                    <option value="txt">TXT</option>
                    <option value="jpg">JPG</option>
                    <option value="png">PNG</option>
                    <option value="other">Otros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Estado de Validación
                  </label>
                  <select
                    value={advancedFilters.validationStatus}
                    onChange={(e) => setAdvancedFilters(prev => ({
                      ...prev,
                      validationStatus: e.target.value as any
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="all">Todos</option>
                    <option value="verified">Verificadas</option>
                    <option value="pending">Pendientes</option>
                    <option value="failed">Fallidas</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Modo de Vista
                  </label>
                  <div className="flex items-center gap-2">
                    {[{ mode: 'table', icon: List }, { mode: 'grid', icon: Grid }, { mode: 'timeline', icon: CalendarIcon }].map(({ mode, icon: Icon }) => (
                      <button
                        key={mode}
                        onClick={() => setViewMode(mode as ViewMode)}
                        className={`p-2 rounded-md transition-colors ${
                          viewMode === mode
                            ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bulk Actions */}
      {bulkActionMode && selectedEvidences.size > 0 && (
        <BulkActions
          selectedCount={selectedEvidences.size}
          onSelectAll={selectAllEvidences}
          onDeselectAll={deselectAllEvidences}
          onDelete={handleBulkDelete}
          onTag={handleBulkTag}
          onExport={handleBulkExport}
          onCancel={() => {
            setBulkActionMode(false);
            setSelectedEvidences(new Set());
          }}
        />
      )}

      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {filteredEvidences.length} de {evidences.length} evidencias
          </span>
          {selectedEvidences.size > 0 && (
            <span className="text-sm text-primary-600 dark:text-primary-400">
              {selectedEvidences.size} seleccionadas
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {useVirtualScrolling && (
            <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
              Scroll Virtual Activo
            </span>
          )}
          
          <button
            onClick={() => setBulkActionMode(!bulkActionMode)}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              bulkActionMode
                ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            Selección Múltiple
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        {error ? (
          <div className="text-center py-12">
            <AlertTriangle className="h-12 w-12 text-red-500 dark:text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-red-900 dark:text-red-200 mb-2">
              Error Loading Evidence
            </h3>
            <p className="text-red-700 dark:text-red-300 mb-4">{error}</p>
            <button
              onClick={loadEvidences}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              <RefreshCcw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        ) : filteredEvidences.length === 0 ? (
          <div className="text-center py-12">
            <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Evidence Found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {searchQuery || selectedFilter !== 'all' 
                ? 'Try adjusting your search terms or filters.' 
                : 'Start by creating your first digital evidence record.'}
            </p>
            {searchQuery || selectedFilter !== 'all' ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFilter('all');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-primary-600 hover:text-primary-700 font-medium"
              >
                Clear Filters
              </button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Render different views based on viewMode */}
            {useVirtualScrolling ? (
              <VirtualizedEvidenceTable
                evidences={filteredEvidences}
                selectedEvidences={selectedEvidences}
                bulkActionMode={bulkActionMode}
                onToggleSelection={toggleEvidenceSelection}
                onPreview={handlePreview}
                onVerifyHash={verifyEvidenceHash}
                viewMode={viewMode}
              />
            ) : viewMode === 'table' ? (
              <EvidenceTable 
                evidences={filteredEvidences}
                selectedEvidences={selectedEvidences}
                bulkActionMode={bulkActionMode}
                onToggleSelection={toggleEvidenceSelection}
                onPreview={handlePreview}
                onVerifyHash={verifyEvidenceHash}
              />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredEvidences.map((evidence) => (
                  <div key={evidence.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getFileTypeIcon(evidence.filename)}
                        {getValidationStatusIcon((evidence as any).validationStatus || 'pending')}
                      </div>
                      
                      {bulkActionMode && (
                        <button
                          onClick={() => toggleEvidenceSelection(evidence.id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          {selectedEvidences.has(evidence.id) ? (
                            <CheckSquare className="h-4 w-4 text-primary-600" />
                          ) : (
                            <Square className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </div>
                    
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2 truncate" title={evidence.filename}>
                      {evidence.filename}
                    </h3>
                    
                    <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                      <div>Size: {formatBytes(evidence.size)}</div>
                      <div>Date: {formatDate(evidence.timestamp)}</div>
                      {evidence.tag && (
                        <div className="flex items-center gap-1">
                          <Tag className="h-3 w-3" />
                          <span className="truncate">{evidence.tag}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => handlePreview(evidence)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                      >
                        <Eye className="h-3 w-3" />
                        Preview
                      </button>
                      
                      <button
                        onClick={() => verifyEvidenceHash(evidence.id)}
                        className="inline-flex items-center justify-center gap-1 px-2 py-1 text-xs bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-800 rounded transition-colors"
                        title="Verify Hash"
                      >
                        <Hash className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Timeline View */
              <div className="space-y-4">
                {Object.entries(
                  filteredEvidences.reduce((groups, evidence) => {
                    const date = new Date(evidence.timestamp).toDateString();
                    if (!groups[date]) groups[date] = [];
                    groups[date].push(evidence);
                    return groups;
                  }, {} as Record<string, Evidence[]>)
                ).map(([date, dayEvidences]) => (
                  <div key={date} className="space-y-3">
                    <h3 className="font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                      {date}
                    </h3>
                    <div className="space-y-2 ml-4">
                      {dayEvidences.map((evidence) => (
                        <div key={evidence.id} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-sm transition-shadow">
                          {bulkActionMode && (
                            <button
                              onClick={() => toggleEvidenceSelection(evidence.id)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              {selectedEvidences.has(evidence.id) ? (
                                <CheckSquare className="h-4 w-4 text-primary-600" />
                              ) : (
                                <Square className="h-4 w-4" />
                              )}
                            </button>
                          )}
                          
                          <div className="flex items-center gap-2">
                            {getFileTypeIcon(evidence.filename)}
                            {getValidationStatusIcon((evidence as any).validationStatus || 'pending')}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 dark:text-white truncate">
                              {evidence.filename}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {formatBytes(evidence.size)} • {formatDate(evidence.timestamp)}
                              {evidence.tag && (
                                <span className="ml-2 inline-flex items-center gap-1">
                                  <Tag className="h-3 w-3" />
                                  {evidence.tag}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handlePreview(evidence)}
                              className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
                              title="Preview"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            
                            <button
                              onClick={() => verifyEvidenceHash(evidence.id)}
                              className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
                              title="Verify Hash"
                            >
                              <Hash className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      {previewEvidence && (
        <EvidencePreview
          evidence={previewEvidence}
          onClose={closePreview}
          onVerifyHash={() => verifyEvidenceHash(previewEvidence.id)}
        />
      )}
    </div>
  );
}