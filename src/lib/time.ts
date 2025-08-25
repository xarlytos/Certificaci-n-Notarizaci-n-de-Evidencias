import { format, formatDistanceToNow } from 'date-fns';
import { es, enUS } from 'date-fns/locale';

const locales = { es, en: enUS };

export function formatDate(date: string | Date, locale: 'es' | 'en' = 'es'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'PPpp', { locale: locales[locale] });
}

export function formatRelativeTime(date: string | Date, locale: 'es' | 'en' = 'es'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(dateObj, { 
    addSuffix: true,
    locale: locales[locale]
  });
}

export function formatShortDate(date: string | Date, locale: 'es' | 'en' = 'es'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'PP', { locale: locales[locale] });
}