import React, { useState, useEffect } from 'react';
import { X, BookmarkPlus, RotateCcw, Book, Calendar, Building2, Tag, Users, Globe, Hash, AlertTriangle, RefreshCw, CheckCircle2, BookmarkCheck, ExternalLink } from 'lucide-react';
import BookCoverImage from './BookCoverImage';

export default function BookResultModal({
  isOpen,
  isLoading,
  book,
  existingDuplicate = null,
  onOpenExistingBook,
  onClose,
  onSaveBook,
  onRetryScan,
  onOpenManualInput,
}) {
  const [resolvedCover, setResolvedCover] = useState(book?.cover || null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setResolvedCover(book?.cover || null);
    setIsSaved(false);
  }, [book]);

  if (!isOpen) return null;

  // Loading State
  if (isLoading) {
    return (
      <div role="dialog" data-dialog="loading" tabIndex={-1} aria-modal="true" aria-label="Vyhledávání knihy" className="book-dialog dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
        <div style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--ink)' }} className="w-full max-w-sm p-8 border rounded-xl text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--muted)' }} />
          </div>
          <div>
            <h3 className="text-2xl font-medium font-serif">Vyhledávám knihu...</h3>
            <p style={{ color: 'var(--muted)' }} className="text-xs mt-1">Hledáme údaje podle ISBN ve veřejných knižních katalozích.</p>
          </div>
        </div>
      </div>
    );
  }

  // Book Not Found State
  if (!book) {
    return (
      <div role="dialog" data-dialog="result" tabIndex={-1} aria-modal="true" aria-label="Kniha nebyla nalezena" className="book-dialog dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
        <div style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--ink)' }} className="relative w-full max-w-md p-6 border rounded-xl text-center">
          {/* Top-Right 'X' Close Button */}
          <button
            onClick={onClose}
            style={{ backgroundColor: 'var(--accent-ink)', color: 'var(--paper)' }}
            className="absolute top-4 right-4 p-2 rounded-full cursor-pointer"
            data-dialog-close aria-label="Zavřít"
          >
            <X className="w-5 h-5" />
          </button>

          <div style={{ backgroundColor: 'var(--parchment)', borderColor: 'var(--line)', color: 'var(--muted)' }} className="w-14 h-14 mx-auto mb-4 rounded-xl border flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>

          <h3 className="text-xl font-medium font-serif mb-2">Kniha nebyla nalezena</h3>
          <p style={{ color: 'var(--muted)' }} className="text-xs max-w-xs mx-auto mb-6 leading-relaxed">
            Podle naskenovaného kódu se v dostupných katalozích nepodařilo najít žádné informace o knize. Některé starší knihy nemají čárový kód nebo mají odlišný formát.
          </p>

          <div className="space-y-3">
            <button
              onClick={onRetryScan}
              style={{ backgroundColor: 'var(--accent-ink)', color: 'var(--paper)' }}
              className="w-full py-3.5 px-4 font-semibold rounded-xl flex items-center justify-center gap-2 text-xs  cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Zkusit skenovat znovu
            </button>

            <button
              onClick={() => {
                onClose();
                onOpenManualInput();
              }}
              style={{ backgroundColor: 'var(--parchment)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              className="w-full py-3 px-4 font-semibold rounded-xl border text-xs cursor-pointer"
            >
              Zadat ISBN ručně
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Book Found State
  const handleSave = () => {
    setIsSaved(true);
    // Persist verified cover as book.cover
    const bookToSave = {
      ...book,
      cover: resolvedCover || book.cover,
    };
    onSaveBook(bookToSave);
  };

  const isDuplicate = !!existingDuplicate;

  return (
    <div role="dialog" data-dialog="result" tabIndex={-1} aria-modal="true" aria-label="Detail knihy" className="book-dialog dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-fadeIn overflow-y-auto">
      <div style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }} className="relative w-full max-w-xl dialog-card my-auto border overflow-hidden flex flex-col">
        {/* Top-Right 'X' Close Button */}
        <button
          onClick={onClose}
          style={{ backgroundColor: 'var(--accent-ink)', color: 'var(--paper)' }}
          className="absolute top-3.5 right-3.5 z-20 p-2 rounded-full cursor-pointer"
          data-dialog-close aria-label="Zavřít"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Scrollable Content */}
        <div style={{ color: 'var(--ink)' }} className="dialog-book-body overflow-y-auto p-5 space-y-4">
          {/* Duplicate Notice Banner */}
          {isDuplicate && (
            <div
              style={{ backgroundColor: 'var(--parchment)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              className="p-3.5 rounded-xl border flex items-center gap-3 text-left"
            >
              <div
                style={{ backgroundColor: 'var(--accent-ink)', color: 'var(--paper)' }}
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              >
                <BookmarkCheck className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium font-serif leading-snug">
                  Tato kniha již je ve vaší knihovně
                </p>
                <p style={{ color: 'var(--muted)' }} className="text-xs leading-tight mt-0.5">
                  Knihu nelze přidat vícekrát. Můžete si otevřít existující záznam.
                </p>
              </div>
            </div>
          )}

          {/* Cover & Hero Section */}
          <div className="dialog-book-hero flex gap-4 items-center pt-1">
            {/* Book Cover / Placeholder */}
            <div style={{ backgroundColor: 'var(--parchment)', borderColor: 'var(--line)' }} className="dialog-cover relative w-28 h-40 shrink-0 overflow-hidden border flex items-center justify-center">
              <BookCoverImage
                book={book}
                size="normal"
                onResolvedCover={(url) => setResolvedCover(url)}
              />
            </div>

            {/* Title & Author Header */}
            <div className="space-y-1.5 flex-1">
              <span style={{ backgroundColor: 'var(--parchment)', color: 'var(--ink)', borderColor: 'var(--line)' }} className="book-status inline-block text-xs font-bold ">
                {isDuplicate ? 'Kniha v knihovně' : 'Naskenovaná kniha'}
              </span>
              <h2 style={{ color: 'var(--ink)' }} className="text-3xl font-medium font-serif leading-tight">
                {book.title}
              </h2>
              <p style={{ color: 'var(--muted)' }} className="text-sm font-bold">
                {book.author}
              </p>
            </div>
          </div>

          {/* Detailed Metadata Grid */}
          <div style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--line)' }} className="dialog-metadata p-4 border text-sm">
            <div style={{ borderColor: 'var(--line)' }} className="flex items-center justify-between py-1.5 border-b">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Book className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                Název
              </span>
              <span style={{ color: 'var(--ink)' }} className="font-bold text-right break-words font-serif">{book.title}</span>
            </div>

            <div style={{ borderColor: 'var(--line)' }} className="flex items-center justify-between py-1.5 border-b">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                Autor
              </span>
              <span style={{ color: 'var(--ink)' }} className="font-bold text-right break-words">{book.author}</span>
            </div>

            <div style={{ borderColor: 'var(--line)' }} className="flex items-center justify-between py-1.5 border-b">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                Rok vydání
              </span>
              <span style={{ color: 'var(--ink)' }} className="font-bold">{book.year}</span>
            </div>

            <div style={{ borderColor: 'var(--line)' }} className="flex items-center justify-between py-1.5 border-b">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                Nakladatelství
              </span>
              <span style={{ color: 'var(--ink)' }} className="font-bold text-right break-words">{book.publisher}</span>
            </div>

            <div style={{ borderColor: 'var(--line)' }} className="flex items-center justify-between py-1.5 border-b">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Tag className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                Žánr
              </span>
              <span style={{ color: 'var(--ink)' }} className="font-bold text-right break-words">{book.genre}</span>
            </div>

            <div style={{ borderColor: 'var(--line)' }} className="flex items-center justify-between py-1.5 border-b">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                Cílená věková skupina
              </span>
              <span style={{ color: 'var(--muted)' }} className="font-semibold">{book.ageGroup}</span>
            </div>

            <div style={{ borderColor: 'var(--line)' }} className="flex items-center justify-between py-1.5 border-b">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Globe className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                Jazyk
              </span>
              <span style={{ color: 'var(--ink)' }} className="font-bold">{book.language || 'Neznámý'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span style={{ color: 'var(--muted)' }} className="flex items-center gap-2 font-medium">
                <Hash className="w-4 h-4 shrink-0" style={{ color: 'var(--copper)' }} />
                ISBN
              </span>
              <span style={{ color: 'var(--muted)' }} className="font-mono font-bold">{book.isbn}</span>
            </div>
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div style={{ backgroundColor: 'var(--parchment)', borderColor: 'var(--line)' }} className="dialog-actions p-4 border-t flex items-center gap-3 shrink-0">
          <button
            onClick={onClose}
            style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--line)', color: 'var(--ink)' }}
            className="flex-1 py-3.5 px-4 font-bold text-xs rounded-xl border text-center cursor-pointer"
          >
            Zavřít
          </button>

          {isDuplicate ? (
            <button
              onClick={() => onOpenExistingBook(existingDuplicate)}
              style={{
                backgroundColor: 'var(--accent-ink)',
                color: 'var(--paper)',
              }}
              className="flex-1 py-3.5 px-4 font-semibold text-xs rounded-xl flex items-center justify-center gap-2  cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              Otevřít v knihovně
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={isSaved}
              style={{
                backgroundColor: isSaved ? '#15803D' : 'var(--accent-ink)',
                color: 'var(--paper)'
              }}
              className="flex-1 py-3.5 px-4 font-semibold text-xs rounded-xl flex items-center justify-center gap-2  cursor-pointer"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Uloženo!
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4" />
                  Uložit knihu
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
