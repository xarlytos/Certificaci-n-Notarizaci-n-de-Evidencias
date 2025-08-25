import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { useToast } from './Toast';

interface CopyButtonProps {
  text: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'ghost' | 'outline' | 'solid';
  onCopy?: () => void;
}

export function CopyButton({
  text,
  className,
  size = 'md',
  variant = 'ghost',
  onCopy,
}: CopyButtonProps) {
  const { t } = useTranslation();
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopy?.();
      addToast({
        type: 'success',
        title: t('common.copied'),
        message: t('common.copiedToClipboard'),
        duration: 2000
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
      addToast({
        type: 'error',
        title: t('common.copyFailed'),
        message: t('common.copyErrorMessage'),
        duration: 3000
      });
    }
  };

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-10 w-10',
  };

  const variantClasses = {
    ghost: 'hover:bg-gray-100 dark:hover:bg-gray-700',
    outline: 'border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700',
    solid: 'bg-primary-600 hover:bg-primary-700 text-white',
  };

  const iconSize = {
    sm: 16,
    md: 18,
    lg: 20,
  };

  return (
    <button
      onClick={handleCopy}
      className={clsx(
        'inline-flex items-center justify-center rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      title={t('common.copy')}
      aria-label={t('common.copy')}
    >
      {copied ? (
        <Check size={iconSize[size]} className="text-success-600" />
      ) : (
        <Copy size={iconSize[size]} />
      )}
    </button>
  );
}