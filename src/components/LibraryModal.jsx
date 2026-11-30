import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  Library,
  Trash2,
  Book,
  ScanLine,
  PenLine,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';
import BookCoverImage from './BookCoverImage';
import './dialogs.css';
import { filterBooks, sortBooks, getUniqueFilterOptions } from '../services/filterService';

export default function LibraryModal({
  isOpen,
  books,
  onClose,
  onSelectBook,
  onDeleteBook,
  onStartScan,
  onOpenManualInput,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedAuthor, setSelectedAuthor] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [showFilters, setShowFilters] = useState(false);

  // Dynamic filter options based on existing books
  const filterOptions = useMemo(() => getUniqueFilterOptions(books), [books]);

  // Check if any filter is active
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedGenre !== 'all' ||
    selectedAuthor !== 'all' ||
    selectedLanguage !== 'all' ||
    sortBy !== 'date-desc';

  // Reset all filters to default
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
    setSelectedAuthor('all');
    setSelectedLanguage('all');
    setSortBy('date-desc');
  };

  // Filtered and sorted books
  const processedBooks = useMemo(() => {
    const filtered = filterBooks(books, {
      searchQuery,
      genre: selectedGenre,
      author: selectedAuthor,
      language: selectedLanguage,
    });
    return sortBooks(filtered, sortBy);
  }, [books, searchQuery, selectedGenre, selectedAuthor, selectedLanguage, sortBy]);

  if (!isOpen) return null;

  const countLabel = books.length === 1 ? 'kniha' : books.length >= 2 && books.length <= 4 ? 'knihy' : 'knih';

  return (
    <section className="book-dialog library-screen" role="dialog" data-dialog="library" tabIndex={-1} aria-modal="true" aria-labelledby="library-title">
      <header className="library-header">
        <div className="library-header-inner">
          <div>
            <h2 id="library-title">Moje knihovna</h2>
            <p>{books.length} {countLabel}{books.length !== processedBooks.length && ` · Zobrazeno ${processedBooks.length}`}</p>
          </div>
          <button type="button" className="dialog-dismiss" onClick={onClose} data-dialog-close aria-label="Zavřít knihovnu">
            <X size={20} />
          </button>
        </div>
      </header>

      <div className="library-scroll">
        <div className="library-contents">
          {books.length > 0 && (
            <div className="library-tools">
              <div className="library-search-row">
                <div className="library-query">
                  <Search size={18} aria-hidden="true" />
                  <input type="text" aria-label="Vyhledat v knihovně" placeholder="Vyhledat v knihovně…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                  {searchQuery && (
                    <button type="button" onClick={() => setSearchQuery('')} aria-label="Vymazat hledání"><X size={16} /></button>
                  )}
                </div>
                <button className="library-filter-toggle" type="button" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} aria-controls="library-filters">
                  <SlidersHorizontal size={17} /> Filtry
                </button>
                {hasActiveFilters && (
                  <button className="library-reset" type="button" onClick={handleResetFilters} aria-label="Resetovat filtry" title="Resetovat filtry"><RotateCcw size={17} /></button>
                )}
              </div>
              {showFilters && (
                <div id="library-filters" className="library-filters">
                  <label>Řazení
                    <select aria-label="Řazení" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="date-desc">Nejnověji přidané</option>
                      <option value="date-asc">Nejdříve přidané</option>
                      <option value="title-asc">Název (A–Z)</option>
                      <option value="title-desc">Název (Z–A)</option>
                      <option value="year-desc">Nejnovější vydání</option>
                      <option value="year-asc">Nejstarší vydání</option>
                    </select>
                  </label>
                  {[
                    ['Žánr', selectedGenre, setSelectedGenre, 'Všechny žánry', filterOptions.genres],
                    ['Autor', selectedAuthor, setSelectedAuthor, 'Všichni autoři', filterOptions.authors],
                    ['Jazyk', selectedLanguage, setSelectedLanguage, 'Všechny jazyky', filterOptions.languages],
                  ].map(([label, value, setValue, allLabel, options]) => (
                    <label key={label}>{label}
                      <select aria-label={label} value={value} onChange={(e) => setValue(e.target.value)}>
                        <option value="all">{allLabel}</option>
                        {options.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {books.length === 0 ? (
            <div className="library-empty">
              <div className="library-empty-mark"><Library size={40} strokeWidth={1.25} /></div>
              <h3>Knihovna je zatím prázdná</h3>
              <p>Naskenujte čárový kód své první knihy nebo zadejte její údaje ručně.</p>
              <div className="library-empty-actions">
                <button className="library-action" onClick={() => { onClose(); onStartScan(); }}><ScanLine size={17} /> Naskenovat knihu</button>
                {onOpenManualInput && (
                  <button className="library-action secondary" onClick={() => { onClose(); onOpenManualInput('manual'); }}><PenLine size={16} /> Přidat ručně</button>
                )}
              </div>
            </div>
          ) : processedBooks.length === 0 ? (
            <div className="library-empty">
              <div className="library-empty-mark"><Book size={34} strokeWidth={1.4} /></div>
              <h3>Žádná kniha neodpovídá hledání</h3>
              <p>Zkuste jiný výraz nebo vymažte nastavené filtry.</p>
              <button className="library-action secondary" onClick={handleResetFilters}><RotateCcw size={16} /> Resetovat filtry</button>
            </div>
          ) : (
            <ul className="library-list">
              {processedBooks.map((book) => (
                <li key={book.id} className="library-entry">
                  <button className="library-open" onClick={() => onSelectBook(book)}>
                    <span className="library-cover" aria-hidden="true"><BookCoverImage book={book} size="thumb" /></span>
                    <span className="library-entry-text">
                      <strong>{book.title}</strong>
                      <span>{book.author}</span>
                      <small>{[book.year && book.year !== 'Neuvedeno' && book.year, book.genre || book.isbn].filter(Boolean).join(' · ')}</small>
                    </span>
                  </button>
                  <button className="library-delete" aria-label={`Odstranit knihu ${book.title}`} title="Odstranit knihu" onClick={() => onDeleteBook(book.id)}><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
