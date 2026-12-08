'use client';

import { LuImage, LuTrash2, LuUpload } from 'react-icons/lu';

import { useUploadStorageFile } from '../../features/storageFiles/hooks';
import { AlertBanner } from '../../ui/AlertBanner';

/** A stored image as the API returns it (StorageFileField). */
type StoredImage = { file_key: string; public_url: string | null } | null;

type SingleImageUploadProps = {
  label: string;
  /** Form field name — used for data-field and the input id. */
  field: string;
  value: StoredImage;
  onChange: (image: StoredImage) => void;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  /** Alt text for the preview. */
  previewAlt?: string;
};

/** One image via the presigned upload flow (useUploadStorageFile): pick,
 * upload, preview, remove. The value is the stored image, so a fresh
 * upload previews straight away. */
const SingleImageUpload = ({
  label,
  field,
  value,
  onChange,
  disabled = false,
  required = false,
  error: fieldError,
  previewAlt = '',
}: SingleImageUploadProps) => {
  const { execute: upload, loading: uploading, error } = useUploadStorageFile();
  const inputId = `${field}-input`;

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    try {
      const result = await upload(file);
      onChange({
        file_key: result.file_key,
        public_url: result.public_url ?? null,
      });
    } catch {
      // useUploadStorageFile keeps the message in `error`, shown below.
    }
  };

  return (
    <div className="mb-4" data-field={field}>
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-slate-900"
      >
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="mt-2">
        <AlertBanner message={error} />
        {value ? (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
            {value.public_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value.public_url}
                alt={previewAlt}
                className="size-16 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <LuImage className="size-5" aria-hidden />
              </span>
            )}
            <span className="min-w-0 flex-1 truncate text-sm text-slate-600">
              {value.file_key}
            </span>
            <button
              type="button"
              onClick={() => onChange(null)}
              disabled={disabled || uploading}
              aria-label={`Remove ${label.toLowerCase()}`}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LuTrash2 className="size-4" />
            </button>
          </div>
        ) : (
          <label
            htmlFor={inputId}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-4 py-6 text-center transition hover:border-brand-300 hover:bg-slate-50 ${
              disabled || uploading ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            <LuUpload className="size-4 text-slate-400" aria-hidden />
            <span className="text-sm text-slate-500">
              {uploading ? 'Uploading…' : 'Click to choose an image'}
            </span>
          </label>
        )}
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={disabled || uploading}
          aria-invalid={fieldError ? true : undefined}
          onChange={(e) => {
            handleFileChange(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      {fieldError && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {fieldError}
        </p>
      )}
    </div>
  );
};

export { SingleImageUpload };
export type { StoredImage };
