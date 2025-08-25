import React, { useState, useRef, useEffect } from 'react';
import { 
  CheckSquare, 
  Square, 
  Trash2, 
  Tag, 
  Download, 
  Archive, 
  X,
  ChevronDown,
  AlertTriangle
} from 'lucide-react';

type ExportFormat = 'csv' | 'pdf' | 'json' | 'xml';

interface BulkActionsProps {
  selectedCount: number;
  totalCount: number;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onDelete: () => Promise<void>;
  onTag: (tag: string) => Promise<void>;
  onExport: (format: ExportFormat) => Promise<void>;
  exportFormats: ExportFormat[];
}

export function BulkActions({
  selectedCount,
  totalCount,
  onSelectAll,
  onDeselectAll,
  onDelete,
  onTag,
  onExport,
  exportFormats
}: BulkActionsProps) {
  const [showTagDialog, setShowTagDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [tagValue, setTagValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const tagInputRef = useRef<HTMLInputElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showTagDialog && tagInputRef.current) {
      tagInputRef.current.focus();
    }
  }, [showTagDialog]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
      if (deleteDialogRef.current && !deleteDialogRef.current.contains(event.target as Node)) {
        setShowDeleteDialog(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectToggle = () => {
    if (selectedCount === totalCount) {
      onDeselectAll();
    } else {
      onSelectAll();
    }
  };

  const handleTagSubmit = async () => {
    if (!tagValue.trim() || isLoading) return;
    
    setIsLoading(true);
    try {
      await onTag(tagValue.trim());
      setTagValue('');
      setShowTagDialog(false);
    } catch (error) {
      console.error('Failed to tag items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      await onDelete();
      setShowDeleteDialog(false);
    } catch (error) {
      console.error('Failed to delete items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (format: ExportFormat) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      await onExport(format);
      setShowExportMenu(false);
    } catch (error) {
      console.error('Failed to export items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTagSubmit();
    } else if (e.key === 'Escape') {
      setShowTagDialog(false);
      setTagValue('');
    }
  };

  return (
    <>
      <div className="flex items-center justify-between p-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
        <div className="flex items-center gap-4">
          {/* Select All Toggle */}
          <button
            onClick={handleSelectToggle}
            className="flex items-center gap-2 text-sm text-primary-700 dark:text-primary-300 hover:text-primary-900 dark:hover:text-primary-100 transition-colors"
          >
            {selectedCount === totalCount ? (
              <CheckSquare className="h-4 w-4" />
            ) : selectedCount > 0 ? (
              <div className="h-4 w-4 border-2 border-primary-600 rounded bg-primary-600 flex items-center justify-center">
                <div className="w-2 h-0.5 bg-white"></div>
              </div>
            ) : (
              <Square className="h-4 w-4" />
            )}
            {selectedCount === 0 ? 'Select All' : 
             selectedCount === totalCount ? 'Deselect All' : 
             `Select All (${selectedCount} selected)`}
          </button>

          {selectedCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-primary-700 dark:text-primary-300">
              <span>{selectedCount} item{selectedCount !== 1 ? 's' : ''} selected</span>
            </div>
          )}
        </div>

        {selectedCount > 0 && (
          <div className="flex items-center gap-2">
            {/* Tag Action */}
            <button
              onClick={() => setShowTagDialog(true)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <Tag className="h-4 w-4" />
              Tag
            </button>

            {/* Export Action */}
            <div className="relative" ref={exportMenuRef}>
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Export
                <ChevronDown className="h-3 w-3" />
              </button>

              {showExportMenu && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
                  <div className="py-1">
                    {exportFormats.map((format) => (
                      <button
                        key={format}
                        onClick={() => handleExport(format)}
                        className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        {format.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Delete Action */}
            <button
              onClick={() => setShowDeleteDialog(true)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Tag Dialog */}
      {showTagDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Tag Selected Items
              </h3>
              <button
                onClick={() => {
                  setShowTagDialog(false);
                  setTagValue('');
                }}
                className="text-gray-400 hover:text-gray-600 rounded-full p-1 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tag for {selectedCount} item{selectedCount !== 1 ? 's' : ''}:
                </label>
                <input
                  ref={tagInputRef}
                  type="text"
                  value={tagValue}
                  onChange={(e) => setTagValue(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Enter tag..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setShowTagDialog(false);
                    setTagValue('');
                  }}
                  className="flex-1 px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleTagSubmit}
                  disabled={!tagValue.trim() || isLoading}
                  className="flex-1 px-4 py-2 text-sm bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Tagging...' : 'Apply Tag'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div 
            ref={deleteDialogRef}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Delete Evidence
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to delete {selectedCount} evidence item{selectedCount !== 1 ? 's' : ''}? 
              This will permanently remove the selected evidence from the system.
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDeleteDialog(false)}
                disabled={isLoading}
                className="flex-1 px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isLoading}
                className="flex-1 px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}