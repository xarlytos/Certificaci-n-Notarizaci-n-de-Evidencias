import { Printer } from 'lucide-react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';

interface PrintButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'ghost' | 'outline' | 'solid';
  onPrint?: () => void;
}

export function PrintButton({
  className,
  size = 'md',
  variant = 'outline',
  onPrint,
}: PrintButtonProps) {
  const { t } = useTranslation();

  const handlePrint = () => {
    onPrint?.();
    window.print();
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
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
      onClick={handlePrint}
      className={clsx(
        'inline-flex items-center gap-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      <Printer size={iconSize[size]} />
      {t('common.print')}
    </button>
  );
}