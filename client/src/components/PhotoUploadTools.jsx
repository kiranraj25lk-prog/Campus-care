import React, { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function compressImageIfNeeded(file) {
  // Only compress files larger than 300 KB and when canvas is supported
  if (file.size <= 300 * 1024 || typeof document === 'undefined') {
    return { file, beforeSize: file.size, afterSize: file.size };
  }

  return new Promise((resolve) => {
    try {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        try {
          const maxWidth = 1600;
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ file, beforeSize: file.size, afterSize: file.size });
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const outType = file.type === 'image/png' ? 'image/jpeg' : file.type;
          canvas.toBlob(
            (blob) => {
              if (blob && blob.size < file.size) {
                const compressed = new File([blob], file.name, { type: outType });
                resolve({ file: compressed, beforeSize: file.size, afterSize: compressed.size });
              } else {
                resolve({ file, beforeSize: file.size, afterSize: file.size });
              }
            },
            outType,
            0.8
          );
        } catch {
          resolve({ file, beforeSize: file.size, afterSize: file.size });
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve({ file, beforeSize: file.size, afterSize: file.size });
      };
      img.src = objUrl;
    } catch {
      resolve({ file, beforeSize: file.size, afterSize: file.size });
    }
  });
}

export default function PhotoUploadTools({ files, setFiles, previews, setPreviews, onError }) {
  const { t } = useTranslation();
  const [dragging, setDragging] = useState(false);
  const [sizeStats, setSizeStats] = useState([]);

  const processFiles = async (selectedList) => {
    if (!selectedList.length) return;
    onError?.('');

    const combinedCount = files.length + selectedList.length;
    const toAdd = selectedList.slice(0, Math.max(0, 3 - files.length));
    if (combinedCount > 3 && toAdd.length === 0) {
      onError?.('Maximum 3 photos allowed.');
      return;
    }

    const nextFiles = [...files];
    const nextPreviews = [...previews];
    const nextStats = [...sizeStats];

    for (const raw of toAdd) {
      if (!ALLOWED_TYPES.includes(raw.type)) {
        onError?.('Only PNG, JPG, JPEG, or WEBP images are allowed.');
        return;
      }
      if (raw.size > MAX_BYTES) {
        onError?.(`"${raw.name}" exceeds the 5 MB size limit.`);
        return;
      }
      const { file: compressed, beforeSize, afterSize } = await compressImageIfNeeded(raw);
      nextFiles.push(compressed);
      nextPreviews.push(URL.createObjectURL(compressed));
      nextStats.push({ beforeSize, afterSize });
    }

    setFiles(nextFiles);
    setPreviews(nextPreviews);
    setSizeStats(nextStats);
  };

  const handleRemove = (index) => {
    try {
      URL.revokeObjectURL(previews[index]);
    } catch {
      // Ignore
    }
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
    setSizeStats((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
        {t('form.photoProof')} <span className="text-[var(--text-muted)] normal-case">(max 3, 5 MB)</span>
      </label>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(Array.from(e.dataTransfer?.files || []));
        }}
        className={`flex items-center justify-center gap-2.5 w-full px-4 py-5 rounded-[20px] border border-dashed cursor-pointer transition text-xs text-[var(--text-secondary)] ${
          dragging
            ? 'border-white bg-white/10'
            : 'border-[var(--border-subtle)] bg-[var(--surface-glass)] hover:bg-[var(--surface-glass-hover)] hover:border-[var(--border-glow)]'
        }`}
      >
        <ImagePlus className="w-4 h-4 shrink-0" />
        <span className="text-center">
          {files.length >= 3 ? 'Maximum 3 photos attached' : t('form.dropPhotos')}
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          disabled={files.length >= 3}
          onChange={(e) => {
            processFiles(Array.from(e.target.files || []));
            e.target.value = '';
          }}
          className="hidden"
        />
      </label>

      {previews.length > 0 && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {previews.map((src, idx) => {
            const stat = sizeStats[idx];
            return (
              <div
                key={src}
                className="relative group rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black/25"
              >
                <div className="aspect-video">
                  <img src={src} alt={`Proof ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
                {stat && (
                  <div className="px-2.5 py-1 text-[10px] text-[var(--text-secondary)] bg-black/60 flex items-center justify-between">
                    <span>{formatBytes(stat.beforeSize)}</span>
                    {stat.afterSize < stat.beforeSize && (
                      <span className="text-emerald-300">→ {formatBytes(stat.afterSize)}</span>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove proof ${idx + 1}`}
                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-black transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
