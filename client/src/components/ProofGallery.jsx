import React from 'react';
import { ExternalLink } from 'lucide-react';
import { parseComplaintDescription } from '../lib/complaintHelpers';

export default function ProofGallery({ description }) {
  const { proofUrls } = parseComplaintDescription(description);
  if (!proofUrls.length) return null;

  return (
    <div>
      <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)] block mb-1.5">
        Photo Proof ({proofUrls.length})
      </span>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {proofUrls.map((url, idx) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black/20 aspect-video block"
          >
            <img
              src={url}
              alt={`Proof ${idx + 1}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
            <span className="absolute bottom-1.5 right-1.5 p-1 rounded-full bg-black/65 text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <ExternalLink className="w-3 h-3" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
