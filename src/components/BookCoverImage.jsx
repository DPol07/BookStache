import React, { useState, useEffect } from 'react';
import { BookOpen } from 'lucide-react';

/**
 * Robust Book Cover Image Component:
 * - Tries cover candidates in order of priority.
 * - Detects broken image loads (onError).
 * - Detects 1x1 pixel empty images (e.g. Open Library transparent GIF or ObalkyKnih 1x1 placeholder).
 * - When a valid image loads, informs the caller via onResolvedCover(validUrl).
 * - Falls back to a clean styled book placeholder if all candidates fail.
 */
export default function BookCoverImage({
  book,
  className = 'w-full h-full object-cover',
  placeholderClassName = '',
  size = 'normal', // 'normal' | 'thumb'
  onResolvedCover,
}) {
  // Build unique list of candidates from book object
  const candidates = React.useMemo(() => {
    if (!book) return [];
    const list = [];
    if (Array.isArray(book.coverCandidates)) {
      list.push(...book.coverCandidates);
    }
    if (book.cover && !list.includes(book.cover)) {
      list.unshift(book.cover);
    }
    if (book.fallbackCover && !list.includes(book.fallbackCover)) {
      list.push(book.fallbackCover);
    }
    if (book.rawIsbn) {
      const olIsbn = `https://covers.openlibrary.org/b/isbn/${book.rawIsbn}-L.jpg`;
      if (!list.includes(olIsbn)) list.push(olIsbn);
      const obalky = `https://www.obalkyknih.cz/api/cover?isbn=${book.rawIsbn}`;
      if (!list.includes(obalky)) list.push(obalky);
    }
    return list.filter(Boolean);
  }, [book?.cover, book?.fallbackCover, book?.coverCandidates, book?.rawIsbn]);

  const [candidateIndex, setCandidateIndex] = useState(0);
  const [hasFailedAll, setHasFailedAll] = useState(false);

  // Reset when book changes
  useEffect(() => {
    setCandidateIndex(0);
    setHasFailedAll(false);
  }, [book?.id, book?.rawIsbn, book?.cover]);

  const currentUrl = candidates[candidateIndex];

  const tryNextCandidate = () => {
    if (candidateIndex + 1 < candidates.length) {
      setCandidateIndex((prev) => prev + 1);
    } else {
      setHasFailedAll(true);
    }
  };

  const handleImageLoad = (e) => {
    const img = e.currentTarget;
    // Check if image is a 1x1 transparent/empty placeholder
    if (img.naturalWidth <= 1 && img.naturalHeight <= 1) {
      tryNextCandidate();
      return;
    }
    // Valid cover loaded!
    if (onResolvedCover && currentUrl) {
      onResolvedCover(currentUrl);
    }
  };

  const handleImageError = () => {
    tryNextCandidate();
  };

  if (!currentUrl || hasFailedAll) {
    return (
      <div
        aria-hidden="true"
        className={`cloth-cover ${size === 'thumb' ? 'cloth-cover-thumb' : ''} ${placeholderClassName}`}
        style={{ backgroundColor: book?.customCoverColor || 'var(--forest)' }}
      >
        <span className="cloth-cover-author">{book?.author}</span>
        <span className="cloth-cover-title">{book?.title}</span>
        <BookOpen size={18} strokeWidth={1.25} />
      </div>
    );
  }

  return (
    <img
      key={currentUrl}
      src={currentUrl}
      alt={book?.title || 'Obálka knihy'}
      onLoad={handleImageLoad}
      onError={handleImageError}
      className={className}
    />
  );
}
