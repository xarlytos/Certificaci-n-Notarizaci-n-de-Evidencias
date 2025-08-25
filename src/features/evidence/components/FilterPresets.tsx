import React, { useState, useRef, useEffect } from 'react';
import { Bookmark, Plus, X, ChevronDown, Settings } from 'lucide-react';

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

interface FilterPresetsProps {
  presets: FilterPreset[];
  activePreset: string | null;
  onLoad: (preset: FilterPreset) => void;
  onSave: (name: string) => void;
  onDelete: (presetId: string) => void;
}

export function FilterPresets({
  presets,
  activePreset,
  onLoad,
  onSave,
  onDelete
}: FilterPresetsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [presetName, setPresetName] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowSaveDialog(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (showSaveDialog && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showSaveDialog]);

  const handleSave = () => {
    if (presetName.trim()) {
      onSave(presetName.trim());
      setPresetName('');
      setShowSaveDialog(false);
      setIsOpen(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setShowSaveDialog(false);
      setPresetName('');
    }
  };

  const getActivePresetName = () => {
    const preset = presets.find(p => p.id === activePreset);
    return preset?.name || 'No preset selected';
  };

  const getFilterSummary = (filters: AdvancedFilters) => {
    const parts = [];
    
    if (filters.fileTypes.length > 0) {
      parts.push(`${filters.fileTypes.length} file type${filters.fileTypes.length !== 1 ? 's' : ''}`);
    }
    
    if (filters.validationStatus !== 'all') {
      parts.push(filters.validationStatus);
    }
    
    if (filters.hasTag !== null) {
      parts.push(filters.hasTag ? 'tagged' : 'untagged');
    }
    
    if (filters.dateRange.from || filters.dateRange.to) {
      parts.push('date range');
    }
    
    if (filters.sizeRange.min > 0 || filters.sizeRange.max < Infinity) {
      parts.push('size range');
    }
    
    return parts.length > 0 ? parts.join(', ') : 'No filters';
  };

  if (presets.length === 0 && !showSaveDialog) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowSaveDialog(true)}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Save current filters as preset
        </button>
        
        {showSaveDialog && (
          <div className="inline-flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Preset name..."
              className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              onClick={handleSave}
              disabled={!presetName.trim()}
              className="px-3 py-2 text-sm bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              Save
            </button>
            <button
              onClick={() => {
                setShowSaveDialog(false);
                setPresetName('');
              }}
              className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Settings className="h-4 w-4" />
          <span>Filter Presets:</span>
        </div>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
        >
          <Bookmark className={`h-4 w-4 ${activePreset ? 'text-primary-600' : 'text-gray-400'}`} />
          <span className="max-w-32 truncate">
            {getActivePresetName()}
          </span>
          <ChevronDown className="h-4 w-4" />
        </button>
        
        {!showSaveDialog && (
          <button
            onClick={() => setShowSaveDialog(true)}
            className="inline-flex items-center gap-1 px-2 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 rounded transition-colors"
            title="Save current filters"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      {showSaveDialog && (
        <div className="inline-flex items-center gap-2 mt-2">
          <input
            ref={inputRef}
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Preset name..."
            className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          <button
            onClick={handleSave}
            disabled={!presetName.trim()}
            className="px-3 py-2 text-sm bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            Save
          </button>
          <button
            onClick={() => {
              setShowSaveDialog(false);
              setPresetName('');
            }}
            className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          <div className="p-2">
            {presets.length > 0 && (
              <div className="mb-2">
                <div className="px-2 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Saved Presets
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {presets.map((preset) => (
                    <div
                      key={preset.id}
                      className={`group flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                        activePreset === preset.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                      }`}
                    >
                      <button
                        onClick={() => {
                          onLoad(preset);
                          setIsOpen(false);
                        }}
                        className="flex-1 text-left"
                      >
                        <div className="flex items-center gap-2">
                          <Bookmark className={`h-4 w-4 ${
                            activePreset === preset.id ? 'text-primary-600' : 'text-gray-400'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {preset.name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {getFilterSummary(preset.filters)}
                            </div>
                          </div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => onDelete(preset.id)}
                        className="p-1 text-gray-400 hover:text-red-600 rounded opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete preset"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activePreset && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2">
                <button
                  onClick={() => {
                    onLoad({ id: '', name: '', filters: {
                      fileTypes: [],
                      sizeRange: { min: 0, max: Infinity },
                      dateRange: { from: null, to: null },
                      validationStatus: 'all',
                      hasTag: null
                    }});
                    setIsOpen(false);
                  }}
                  className="w-full px-2 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Clear preset
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}