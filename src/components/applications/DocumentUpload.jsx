import React from 'react';
import { UploadCloud, FileCheck, X, AlertCircle } from 'lucide-react';
import { validateFile } from '../../utils/validation';

export default function DocumentUpload({
  docType,
  label,
  required = false,
  file,
  onFileSelect,
  error,
}) {
  const inputId = `upload-${docType}`;

  const handleChange = (e) => {
    const selected = e.target.files?.[0] || null;
    if (!selected) return;
    const check = validateFile(selected);
    onFileSelect(docType, selected, check.valid ? null : check.error);
    e.target.value = '';
  };

  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        error
          ? 'border-red-300 bg-red-50/40'
          : file
          ? 'border-forest-300 bg-forest-50/40'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <label htmlFor={inputId} className="block text-sm font-medium text-slate-800">
            {label}
            {required ? (
              <span className="ml-1 text-red-600" aria-hidden="true">
                *
              </span>
            ) : (
              <span className="ml-1.5 text-xs font-normal text-slate-500">(Optional)</span>
            )}
          </label>
          <p className="text-xs text-slate-500">Accepted: PDF, JPG, PNG &bull; Max 10 MB</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {file ? (
            <div className="flex items-center gap-2 rounded-md bg-white border border-forest-200 px-2.5 py-1.5 text-xs text-forest-900">
              <FileCheck className="h-4 w-4 text-forest-700 shrink-0" aria-hidden="true" />
              <span className="max-w-[180px] truncate font-medium">{file.name}</span>
              <span className="text-slate-400">
                ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
              <button
                type="button"
                onClick={() => onFileSelect(docType, null, null)}
                aria-label={`Remove ${label}`}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <label
              htmlFor={inputId}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-forest-300 bg-white px-3 py-1.5 text-xs font-medium text-forest-800 hover:bg-forest-50 transition-colors"
            >
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              <span>Choose File</span>
            </label>
          )}
          <input
            id={inputId}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            onChange={handleChange}
            className="sr-only"
          />
        </div>
      </div>

      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600" role="alert">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
