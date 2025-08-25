import { useState, useRef, useEffect } from 'react';
import { Edit, Check, X, Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from './Toast';

interface EditableTagProps {
  initialTag?: string;
  onSave: (tag: string | undefined) => Promise<void>;
  className?: string;
}

export function EditableTag({ initialTag, onSave, className = '' }: EditableTagProps) {
  const { t } = useTranslation();
  const { addToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [tag, setTag] = useState(initialTag || '');
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = async () => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      const trimmedTag = tag.trim();
      await onSave(trimmedTag || undefined);
      setIsEditing(false);
      
      addToast({
        type: 'success',
        title: t('tag.updated'),
        message: trimmedTag ? t('tag.tagSaved') : t('tag.tagRemoved'),
        duration: 2000
      });
    } catch (error) {
      console.error('Failed to save tag:', error);
      addToast({
        type: 'error',
        title: t('tag.saveFailed'),
        message: t('tag.saveError'),
        duration: 3000
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setTag(initialTag || '');
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className="flex items-center space-x-1 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-full px-3 py-1">
          <Tag size={14} className="text-primary-600 dark:text-primary-400" />
          <input
            ref={inputRef}
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('tag.enterTag')}
            className="bg-transparent border-none outline-none text-sm text-primary-800 dark:text-primary-200 placeholder-primary-500 dark:placeholder-primary-400 min-w-[100px] max-w-[200px]"
            maxLength={50}
            disabled={isSaving}
          />
        </div>
        
        <div className="flex items-center space-x-1">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="p-1 text-green-600 hover:text-green-800 hover:bg-green-100 dark:hover:bg-green-900/20 rounded transition-colors disabled:opacity-50"
            title={t('common.save')}
          >
            <Check size={16} />
          </button>
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors disabled:opacity-50"
            title={t('common.cancel')}
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {initialTag ? (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-200">
          <Tag size={12} className="mr-1" />
          {initialTag}
        </span>
      ) : (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
          <Tag size={12} className="mr-1" />
          {t('tag.noTag')}
        </span>
      )}
      
      <button
        onClick={() => setIsEditing(true)}
        className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
        title={t('tag.editTag')}
      >
        <Edit size={14} />
      </button>
    </div>
  );
}