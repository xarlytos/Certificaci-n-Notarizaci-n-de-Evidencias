import React, { useMemo, useCallback } from 'react';
import { FixedSizeList as List } from 'react-window';
import { 
  CheckSquare, 
  Square, 
  Eye, 
  Hash, 
  FileText, 
  Tag, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Calendar
} from 'lucide-react';
import { Evidence } from '@/types';

type ViewMode = 'table' | 'grid' | 'timeline';

interface VirtualizedEvidenceTableProps {
  evidences: Evidence[];
  selectedEvidences: Set<string>;
  bulkActionMode: boolean;
  onToggleSelection: (evidenceId: string) => void;
  onPreview: (evidence: Evidence) => void;
  onVerifyHash: (evidenceId: string) => Promise<boolean>;
  viewMode: ViewMode;
}

interface RowData {
  evidences: Evidence[];
  selectedEvidences: Set<string>;
  bulkActionMode: boolean;
  onToggleSelection: (evidenceId: string) => void;
  onPreview: (evidence: Evidence) => void;
  onVerifyHash: (evidenceId: string) => Promise<boolean>;
}

const ITEM_HEIGHT = 80; // Height of each row in pixels
const GRID_ITEM_HEIGHT = 200; // Height for grid items
const ITEMS_PER_GRID_ROW = 4; // Number of grid items per row

export function VirtualizedEvidenceTable({
  evidences,
  selectedEvidences,
  bulkActionMode,
  onToggleSelection,
  onPreview,
  onVerifyHash,
  viewMode
}: VirtualizedEvidenceTableProps) {
  
  const formatBytes = useCallback((bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }, []);

  const formatDate = useCallback((timestamp: string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  }, []);

  const getFileTypeIcon = useCallback((filename: string) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    const iconClass = "h-4 w-4";
    
    switch (extension) {
      case 'pdf':
        return <FileText className={`${iconClass} text-red-500`} />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <FileText className={`${iconClass} text-blue-500`} />;
      case 'mp4':
      case 'avi':
      case 'mov':
        return <FileText className={`${iconClass} text-purple-500`} />;
      case 'doc':
      case 'docx':
        return <FileText className={`${iconClass} text-blue-600`} />;
      default:
        return <FileText className={`${iconClass} text-gray-500`} />;
    }
  }, []);

  const getValidationStatusIcon = useCallback((status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  }, []);

  // Table Row Component
  const TableRow = useCallback(({ index, style, data }: { 
    index: number; 
    style: React.CSSProperties; 
    data: RowData;
  }) => {
    const evidence = data.evidences[index];
    const isSelected = data.selectedEvidences.has(evidence.id);
    
    return (
      <div style={style}>
        <div className="flex items-center gap-4 p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
          {/* Selection checkbox */}
          {data.bulkActionMode && (
            <button
              onClick={() => data.onToggleSelection(evidence.id)}
              className="text-gray-400 hover:text-gray-600"
            >
              {isSelected ? (
                <CheckSquare className="h-4 w-4 text-primary-600" />
              ) : (
                <Square className="h-4 w-4" />
              )}
            </button>
          )}

          {/* File type and status icons */}
          <div className="flex items-center gap-2">
            {getFileTypeIcon(evidence.filename)}
            {getValidationStatusIcon((evidence as any).validationStatus || 'pending')}
          </div>

          {/* File info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900 dark:text-white truncate">
                {evidence.filename}
              </span>
              {evidence.tag && (
                <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 rounded-full text-xs">
                  <Tag className="h-3 w-3" />
                  {evidence.tag}
                </div>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
              <span>{formatBytes(evidence.size)}</span>
              <span>{formatDate(evidence.timestamp)}</span>
              <span className="font-mono text-xs truncate max-w-32" title={evidence.hash}>
                {evidence.hash.substring(0, 12)}...
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => data.onPreview(evidence)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
              title="Preview"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              onClick={() => data.onVerifyHash(evidence.id)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
              title="Verify Hash"
            >
              <Hash className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }, [getFileTypeIcon, getValidationStatusIcon, formatBytes, formatDate]);

  // Grid Row Component (displays multiple items per row)
  const GridRow = useCallback(({ index, style, data }: { 
    index: number; 
    style: React.CSSProperties; 
    data: RowData;
  }) => {
    const startIndex = index * ITEMS_PER_GRID_ROW;
    const rowItems = data.evidences.slice(startIndex, startIndex + ITEMS_PER_GRID_ROW);
    
    return (
      <div style={style} className="px-4">
        <div className="grid grid-cols-4 gap-4 py-4">
          {rowItems.map((evidence) => {
            const isSelected = data.selectedEvidences.has(evidence.id);
            
            return (
              <div
                key={evidence.id}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getFileTypeIcon(evidence.filename)}
                    {getValidationStatusIcon((evidence as any).validationStatus || 'pending')}
                  </div>
                  
                  {data.bulkActionMode && (
                    <button
                      onClick={() => data.onToggleSelection(evidence.id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {isSelected ? (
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
                    onClick={() => data.onPreview(evidence)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                  >
                    <Eye className="h-3 w-3" />
                    Preview
                  </button>
                  
                  <button
                    onClick={() => data.onVerifyHash(evidence.id)}
                    className="inline-flex items-center justify-center gap-1 px-2 py-1 text-xs bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-800 rounded transition-colors"
                    title="Verify Hash"
                  >
                    <Hash className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }, [getFileTypeIcon, getValidationStatusIcon, formatBytes, formatDate]);

  // Timeline Row Component
  const TimelineRow = useCallback(({ index, style, data }: { 
    index: number; 
    style: React.CSSProperties; 
    data: RowData;
  }) => {
    const evidence = data.evidences[index];
    const isSelected = data.selectedEvidences.has(evidence.id);
    
    return (
      <div style={style} className="px-4">
        <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-sm transition-shadow">
          {data.bulkActionMode && (
            <button
              onClick={() => data.onToggleSelection(evidence.id)}
              className="text-gray-400 hover:text-gray-600"
            >
              {isSelected ? (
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
              onClick={() => data.onPreview(evidence)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
              title="Preview"
            >
              <Eye className="h-4 w-4" />
            </button>
            
            <button
              onClick={() => data.onVerifyHash(evidence.id)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
              title="Verify Hash"
            >
              <Hash className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }, [getFileTypeIcon, getValidationStatusIcon, formatBytes, formatDate]);

  // Prepare data for the virtualized list
  const itemData: RowData = useMemo(() => ({
    evidences,
    selectedEvidences,
    bulkActionMode,
    onToggleSelection,
    onPreview,
    onVerifyHash,
  }), [evidences, selectedEvidences, bulkActionMode, onToggleSelection, onPreview, onVerifyHash]);

  // Calculate item count and height based on view mode
  const { itemCount, itemHeight, ItemComponent } = useMemo(() => {
    switch (viewMode) {
      case 'grid':
        return {
          itemCount: Math.ceil(evidences.length / ITEMS_PER_GRID_ROW),
          itemHeight: GRID_ITEM_HEIGHT,
          ItemComponent: GridRow
        };
      case 'timeline':
        return {
          itemCount: evidences.length,
          itemHeight: ITEM_HEIGHT + 10, // Add some spacing
          ItemComponent: TimelineRow
        };
      default: // table
        return {
          itemCount: evidences.length,
          itemHeight: ITEM_HEIGHT,
          ItemComponent: TableRow
        };
    }
  }, [viewMode, evidences.length, GridRow, TimelineRow, TableRow]);

  if (evidences.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No Evidence Found
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          No evidence matches your current filters.
        </p>
      </div>
    );
  }

  return (
    <div className="h-96 w-full border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      {/* Table Header for table view */}
      {viewMode === 'table' && (
        <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 font-medium text-sm text-gray-700 dark:text-gray-300">
          {bulkActionMode && <div className="w-4"></div>}
          <div className="w-8">Type</div>
          <div className="flex-1">File Information</div>
          <div className="w-20">Actions</div>
        </div>
      )}
      
      <List
        height={viewMode === 'table' ? 368 : 384} // Adjust for header
        itemCount={itemCount}
        itemSize={itemHeight}
        itemData={itemData}
        className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800"
      >
        {ItemComponent}
      </List>
    </div>
  );
}