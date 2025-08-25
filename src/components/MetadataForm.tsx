import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { metadataSchema, MetadataFormData } from '@/features/evidence/schemas/evidence';
import { clsx } from 'clsx';

interface MetadataFormProps {
  onSubmit: (data: MetadataFormData) => void;
  isSubmitting?: boolean;
  className?: string;
}

export function MetadataForm({
  onSubmit,
  isSubmitting = false,
  className,
}: MetadataFormProps) {
  const { t } = useTranslation();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MetadataFormData>({
    resolver: zodResolver(metadataSchema),
    defaultValues: {
      title: '',
      tag: '',
      note: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={clsx('space-y-6', className)}>
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('metadata.title')}
        </label>
        <input
          {...register('title')}
          type="text"
          id="title"
          placeholder={t('metadata.titlePlaceholder')}
          className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-error-600 dark:text-error-400">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="tag" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('metadata.tag')}
        </label>
        <input
          {...register('tag')}
          type="text"
          id="tag"
          placeholder={t('metadata.tagPlaceholder')}
          className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        {errors.tag && (
          <p className="mt-1 text-sm text-error-600 dark:text-error-400">
            {errors.tag.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="note" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('metadata.note')}
        </label>
        <textarea
          {...register('note')}
          id="note"
          rows={4}
          placeholder={t('metadata.notePlaceholder')}
          className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-vertical"
        />
        {errors.note && (
          <p className="mt-1 text-sm text-error-600 dark:text-error-400">
            {errors.note.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={clsx(
          'w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors',
          isSubmitting && 'opacity-50 cursor-not-allowed'
        )}
      >
        {isSubmitting ? t('common.loading') : t('certificate.certify')}
      </button>
    </form>
  );
}