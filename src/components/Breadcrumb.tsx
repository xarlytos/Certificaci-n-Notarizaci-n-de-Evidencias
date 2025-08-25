import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface BreadcrumbItem {
  label: string;
  path: string;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  const { t } = useTranslation();
  const location = useLocation();

  const defaultItems: BreadcrumbItem[] = [
    { label: t('nav.home'), path: '/' },
  ];

  const currentItems = items || generateBreadcrumbItems(location.pathname, t);
  const allItems = [...defaultItems, ...currentItems];

  return (
    <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
      {allItems.map((item, index) => (
        <div key={item.path} className="flex items-center">
          {index > 0 && <ChevronRight size={16} className="mx-2" />}
          {index === 0 && <Home size={16} className="mr-2" />}
          {index === allItems.length - 1 ? (
            <span className="text-gray-900 dark:text-white font-medium" aria-current="page">
              {item.label}
            </span>
          ) : (
            <Link
              to={item.path}
              className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {item.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}

function generateBreadcrumbItems(pathname: string, t: (key: string) => string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  const items: BreadcrumbItem[] = [];

  if (segments.includes('evidence')) {
    items.push({ label: t('nav.evidence'), path: '/evidence' });
    
    if (segments.includes('history')) {
      items.push({ label: t('nav.history'), path: '/evidence/history' });
    }
    
    if (segments.length > 2 && !segments.includes('history')) {
      items.push({ label: t('nav.details'), path: pathname });
    }
  }

  if (segments.includes('verify')) {
    items.push({ label: t('nav.verify'), path: '/verify' });
  }

  return items;
}