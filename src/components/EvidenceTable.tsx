import { useState, useMemo } from 'react';
import { Eye, Printer, ChevronLeft, ChevronRight, Search, Filter, Grid, List, Calendar, FileText, Hash, CheckSquare, Square, Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Evidence } from '@/types';
import { formatShortDate } from '@/lib/time';
import { formatFileSize } from '@/features/evidence/utils/file';
import { CopyButton } from './CopyButton';
import { clsx } from 'clsx';

interface EvidenceTableProps {
  evidences: Evidence[];
  onPrint?: (id: string) => void;
  className?: string;
  selectedEvidences?: Set<string>;
  bulkActionMode?: boolean;
  onToggleSelection?: (evidenceId: string) => void;
  onPreview?: (evidence: Evidence) => void;
  onVerifyHash?: (evidenceId: string) => Promise<boolean>;
}

const ITEMS_PER_PAGE = 12;

type ViewMode = 'table' | 'cards';
type SortField = 'date' | 'filename' | 'size';
type SortOrder = 'asc' | 'desc';

export function EvidenceTable({ 
  evidences, 
  onPrint, 
  className,
  selectedEvidences = new Set(),
  bulkActionMode = false,
  onToggleSelection,
  onPreview,
  onVerifyHash
}: EvidenceTableProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedTag, setSelectedTag] = useState<string>('');

  // Get unique tags for filter
  const availableTags = useMemo(() => {
    const tags = evidences.map(e => e.tag).filter(Boolean);
    return [...new Set(tags)];
  }, [evidences]);

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let filtered = evidences.filter(evidence => {
      const matchesSearch = !searchTerm || 
        evidence.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evidence.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evidence.hash.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTag = !selectedTag || evidence.tag === selectedTag;
      
      return matchesSearch && matchesTag;
    });

    // Sort data
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortField) {
        case 'date':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case 'filename':
          aValue = a.filename.toLowerCase();
          bValue = b.filename.toLowerCase();
          break;
        case 'size':
          aValue = a.size;
          bValue = b.size;
          break;
        default:
          return 0;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [evidences, searchTerm, selectedTag, sortField, sortOrder]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedData, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedData.length / ITEMS_PER_PAGE);

  // Reset page when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedTag, sortField, sortOrder]);

  const handleView = (id: string) => {
    navigate(`/evidence/${id}`);
  };

  const handlePrint = (id: string) => {
    if (onPrint) {
      onPrint(id);
    } else {
      navigate(`/evidence/${id}`, { state: { print: true } });
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  if (evidences.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="glass-effect rounded-2xl p-8 max-w-md mx-auto">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
            {t('history.noResults')}
          </p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
            {t('history.noResultsDescription')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('space-y-6', className)}>
      {/* Search and Filters Bar */}
      <div className="glass-effect rounded-2xl p-6 space-y-4 fade-in-down">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="relative flex-1 fade-in-left" style={{ animationDelay: '0.1s' }}>
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={t('history.search.placeholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover-glow"
            />
          </div>
          
          {/* Tag Filter */}
          {availableTags.length > 0 && (
            <div className="relative fade-in-left" style={{ animationDelay: '0.2s' }}>
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="pl-10 pr-8 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 appearance-none cursor-pointer hover-glow"
              >
                <option value="">{t('history.filters.allTags')}</option>
                {availableTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          )}
          
          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 fade-in-right" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => setViewMode('cards')}
              className={clsx(
                'px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2 hover-scale',
                viewMode === 'cards'
                  ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              )}
            >
              <Grid size={16} />
              {t('history.view.cards')}
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={clsx(
                'px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2 hover-scale',
                viewMode === 'table'
                  ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              )}
            >
              <List size={16} />
              {t('history.view.table')}
            </button>
          </div>
        </div>
        
        {/* Results Count */}
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 fade-in-up" style={{ animationDelay: '0.4s' }}>
          <span>
            {t('history.results.count', { count: filteredAndSortedData.length, total: evidences.length })}
          </span>
          {(searchTerm || selectedTag) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedTag('');
              }}
              className="text-primary-600 hover:text-primary-700 font-medium hover-scale"
            >
              {t('history.filters.clear')}
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      {filteredAndSortedData.length === 0 ? (
        <div className="text-center py-12">
          <div className="glass-effect rounded-2xl p-8 max-w-md mx-auto">
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
              {t('history.noResultsFiltered')}
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
              {t('history.tryDifferentFilters')}
            </p>
          </div>
        </div>
      ) : (
        <>
          {viewMode === 'cards' ? (
            /* Cards View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedData.map((evidence, index) => (
                <div
                  key={evidence.id}
                  className="glass-effect rounded-2xl p-6 hover:shadow-glow transition-all duration-300 group fade-in-up hover-scale"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-primary-600 transition-colors">
                        {evidence.filename}
                      </h3>
                      {evidence.title && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-1">
                          {evidence.title}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {bulkActionMode && onToggleSelection && (
                        <button
                          onClick={() => onToggleSelection(evidence.id)}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                        >
                          {selectedEvidences.has(evidence.id) ? (
                            <CheckSquare size={16} className="text-primary-600" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                      )}
                      {evidence.tag && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-200">
                          {evidence.tag}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Calendar size={14} />
                      {formatShortDate(evidence.createdAt, i18n.language as 'es' | 'en')}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <FileText size={14} />
                      {formatFileSize(evidence.size)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Hash size={14} className="text-gray-400" />
                      <code className="text-xs text-gray-600 dark:text-gray-400 flex-1 truncate">
                        {evidence.hash.substring(0, 16)}...
                      </code>
                      <CopyButton text={evidence.hash} size="sm" />
                    </div>
                    {/* Validation Status */}
                    <div className="flex items-center gap-2 text-sm">
                      {((evidence as any).validationStatus === 'verified') ? (
                        <><CheckCircle size={14} className="text-green-500" />
                        <span className="text-green-600 dark:text-green-400">Verified</span></>
                      ) : ((evidence as any).validationStatus === 'failed') ? (
                        <><AlertTriangle size={14} className="text-red-500" />
                        <span className="text-red-600 dark:text-red-400">Failed</span></>
                      ) : (
                        <><Clock size={14} className="text-yellow-500" />
                        <span className="text-yellow-600 dark:text-yellow-400">Pending</span></>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    {bulkActionMode && onToggleSelection && (
                      <button
                        onClick={() => onToggleSelection(evidence.id)}
                        className="px-3 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors duration-200 flex items-center justify-center hover-scale"
                        title={selectedEvidences.has(evidence.id) ? 'Deselect' : 'Select'}
                      >
                        {selectedEvidences.has(evidence.id) ? (
                          <CheckSquare size={14} className="text-primary-600" />
                        ) : (
                          <Square size={14} />
                        )}
                      </button>
                    )}
                    {onPreview ? (
                      <button
                        onClick={() => onPreview(evidence)}
                        className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-sm font-medium hover-scale"
                      >
                        <Eye size={14} />
                        Preview
                      </button>
                    ) : (
                      <button
                        onClick={() => handleView(evidence.id)}
                        className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-sm font-medium hover-scale"
                      >
                        <Eye size={14} />
                        {t('common.view')}
                      </button>
                    )}
                    {onVerifyHash ? (
                      <button
                        onClick={() => onVerifyHash(evidence.id)}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200 flex items-center justify-center hover-scale"
                        title="Verify Hash"
                      >
                        <Hash size={14} />
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePrint(evidence.id)}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors duration-200 flex items-center justify-center hover-scale"
                        title={t('common.print')}
                      >
                        <Printer size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Table View */
            <div className="glass-effect rounded-2xl overflow-hidden fade-in-up">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50/50 dark:bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={() => handleSort('date')}
                          className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                        >
                          {t('history.table.date')}
                          {sortField === 'date' && (
                            <span className={clsx('transition-transform', sortOrder === 'desc' ? 'rotate-180' : '')}>
                              ↑
                            </span>
                          )}
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={() => handleSort('filename')}
                          className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                        >
                          {t('history.table.filename')}
                          {sortField === 'filename' && (
                            <span className={clsx('transition-transform', sortOrder === 'desc' ? 'rotate-180' : '')}>
                              ↑
                            </span>
                          )}
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={() => handleSort('size')}
                          className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                        >
                          {t('history.table.size')}
                          {sortField === 'size' && (
                            <span className={clsx('transition-transform', sortOrder === 'desc' ? 'rotate-180' : '')}>
                              ↑
                            </span>
                          )}
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {t('history.table.hash')}
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {t('history.table.tag')}
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {t('history.table.actions')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200/50 dark:divide-gray-700/50">
                    {paginatedData.map((evidence, index) => (
                      <tr key={evidence.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors fade-in-left" style={{ animationDelay: `${index * 0.05}s` }}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {formatShortDate(evidence.createdAt, i18n.language as 'es' | 'en')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="max-w-xs">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {evidence.filename}
                            </p>
                            {evidence.title && (
                              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                {evidence.title}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {formatFileSize(evidence.size)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <code className="text-xs text-gray-600 dark:text-gray-400">
                              {evidence.hash.substring(0, 8)}...
                            </code>
                            <CopyButton text={evidence.hash} size="sm" />
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {evidence.tag && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-200">
                              {evidence.tag}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center gap-2">
                            {bulkActionMode && onToggleSelection && (
                              <button
                                onClick={() => onToggleSelection(evidence.id)}
                                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors hover-scale"
                                title={selectedEvidences.has(evidence.id) ? 'Deselect' : 'Select'}
                              >
                                {selectedEvidences.has(evidence.id) ? (
                                  <CheckSquare size={16} className="text-primary-600" />
                                ) : (
                                  <Square size={16} />
                                )}
                              </button>
                            )}
                            {onPreview ? (
                              <button
                                onClick={() => onPreview(evidence)}
                                className="p-2 text-primary-600 hover:text-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors hover-scale"
                                title="Preview"
                              >
                                <Eye size={16} />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleView(evidence.id)}
                                className="p-2 text-primary-600 hover:text-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors hover-scale"
                                title={t('common.view')}
                              >
                                <Eye size={16} />
                              </button>
                            )}
                            {onVerifyHash ? (
                              <button
                                onClick={() => onVerifyHash(evidence.id)}
                                className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors hover-scale"
                                title="Verify Hash"
                              >
                                <Hash size={16} />
                              </button>
                            ) : (
                              <button
                                onClick={() => handlePrint(evidence.id)}
                                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors hover-scale"
                                title={t('common.print')}
                              >
                                <Printer size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between glass-effect rounded-2xl p-4 fade-in-up">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {t('history.pagination.showing', { 
                  start: (currentPage - 1) * ITEMS_PER_PAGE + 1,
                  end: Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedData.length),
                  total: filteredAndSortedData.length
                })}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-white dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 hover-scale"
                >
                  <ChevronLeft size={16} />
                  {t('history.pagination.previous')}
                </button>
                
                {/* Page Numbers */}
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={clsx(
                          'px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover-scale',
                          currentPage === pageNum
                            ? 'bg-primary-600 text-white shadow-lg'
                            : 'text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800'
                        )}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-white dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 hover-scale"
                >
                  {t('history.pagination.next')}
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}