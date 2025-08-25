import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface ResultBadgeProps {
  type: 'success' | 'error' | 'warning';
  message: string;
  className?: string;
}

export function ResultBadge({ type, message, className }: ResultBadgeProps) {
  const config = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-success-50 dark:bg-success-900/20',
      textColor: 'text-success-800 dark:text-success-200',
      iconColor: 'text-success-600 dark:text-success-400',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-error-50 dark:bg-error-900/20',
      textColor: 'text-error-800 dark:text-error-200',
      iconColor: 'text-error-600 dark:text-error-400',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-warning-50 dark:bg-warning-900/20',
      textColor: 'text-warning-800 dark:text-warning-200',
      iconColor: 'text-warning-600 dark:text-warning-400',
    },
  };

  const { icon: Icon, bgColor, textColor, iconColor } = config[type];

  return (
    <div
      className={clsx(
        'inline-flex items-center gap-2 px-4 py-2 rounded-lg',
        bgColor,
        textColor,
        className
      )}
    >
      <Icon className={clsx('h-5 w-5', iconColor)} />
      <span className="font-medium">{message}</span>
    </div>
  );
}