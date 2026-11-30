import React, { useState } from 'react';
import useDialogFocus from './useDialogFocus';
import Header from './components/Header';
import MainScreen from './components/MainScreen';
import ScannerModal from './components/ScannerModal';
import ManualBookModal from './components/ManualBookModal';
import BookResultModal from './components/BookResultModal';
import LibraryModal from './components/LibraryModal';
import BookDetailModal from './components/BookDetailModal';

import { fetchBookByIsbn } from './services/bookApi';
import { getSavedBooks, saveBook, deleteBook, updateBook, findDuplicateBook } from './services/storage';

export default function App() {
  const [libraryBooks, setLibraryBooks] = useState(getSavedBooks);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [manualTab, setManualTab] = useState(null);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  const [isLoadingBook, setIsLoadingBook] = useState(false);
  const [scannedBookResult, setScannedBookResult] = useState(null); // { book, searched: bool }
  const [selectedBookForDetail, setSelectedBookForDetail] = useState(null);

  let dialogKey = null;
  if (selectedBookForDetail) dialogKey = 'detail';
  else if (isLibraryOpen) dialogKey = 'library';
  else if (isLoadingBook) dialogKey = 'loading';
  else if (scannedBookResult) dialogKey = 'result';
  else if (manualTab) dialogKey = 'manual';
  else if (isScannerOpen) dialogKey = 'scanner';
  useDialogFocus(dialogKey);

  // Handle ISBN search (from scanner or manual entry)
  const handleLookupIsbn = async (rawInput) => {
    setIsScannerOpen(false);
    setManualTab(null);
    setIsLoadingBook(true);

    try {
      const bookData = await fetchBookByIsbn(rawInput);
      setScannedBookResult({ book: bookData, searched: true });
    } catch (e) {
      console.error('Error fetching book:', e);
      setScannedBookResult({ book: null, searched: true });
    } finally {
      setIsLoadingBook(false);
    }
  };

  // Check if current scanned book is already in the library
  const duplicateExistingBook = scannedBookResult?.book
    ? findDuplicateBook(scannedBookResult.book, libraryBooks)
    : null;

  // Save book and return to main screen
  const handleSaveBook = (bookToSave) => {
    if (!bookToSave) return;
    const result = saveBook(bookToSave);
    const updated = getSavedBooks();
    setLibraryBooks(updated);

    setTimeout(() => {
      setScannedBookResult(null);
    }, 300);
    return result;
  };

  // Direct save for manual books without ISBN or online search selections
  const handleSaveDirectBook = (bookToSave) => {
    if (!bookToSave) return;
    saveBook(bookToSave);
    const updated = getSavedBooks();
    setLibraryBooks(updated);
    setManualTab(null);
  };

  // Open existing book detail from duplicate detection notice
  const handleOpenExistingBook = (existingBook) => {
    setScannedBookResult(null);
    setSelectedBookForDetail(existingBook);
  };

  // Update book in library
  const handleUpdateBook = (updatedBook) => {
    const result = updateBook(updatedBook);
    if (result.success) {
      const updated = getSavedBooks();
      setLibraryBooks(updated);
      setSelectedBookForDetail(result.book);
    }
    return result;
  };

  // Delete book from library
  const handleDeleteBook = (id) => {
    deleteBook(id);
    const updated = getSavedBooks();
    setLibraryBooks(updated);

    if (selectedBookForDetail && selectedBookForDetail.id === id) {
      setSelectedBookForDetail(null);
    }
  };

  return (
    <>
      <div inert={dialogKey !== null}>
        <Header
          libraryCount={libraryBooks.length}
          onOpenLibrary={() => setIsLibraryOpen(true)}
        />
        <MainScreen
          books={libraryBooks}
          onStartScan={() => setIsScannerOpen(true)}
          onOpenManualInput={setManualTab}
          onOpenLibrary={() => setIsLibraryOpen(true)}
          onSelectBook={setSelectedBookForDetail}
        />
      </div>

      {/* Barcode Scanner Viewfinder Modal */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleLookupIsbn}
        onOpenManualInput={() => {
          setIsScannerOpen(false);
          setManualTab('isbn');
        }}
      />

      {/* Unified Manual Book & Search Entry Modal */}
      <ManualBookModal
        isOpen={!!manualTab}
        activeTab={manualTab}
        onTabChange={setManualTab}
        onClose={() => setManualTab(null)}
        onSubmitIsbn={handleLookupIsbn}
        onSaveDirectBook={handleSaveDirectBook}
      />

      {/* Book Result Modal (Scanned / Searched) */}
      <BookResultModal
        isOpen={isLoadingBook || (scannedBookResult && scannedBookResult.searched)}
        isLoading={isLoadingBook}
        book={scannedBookResult?.book || null}
        existingDuplicate={duplicateExistingBook}
        onOpenExistingBook={handleOpenExistingBook}
        onClose={() => setScannedBookResult(null)}
        onSaveBook={handleSaveBook}
        onRetryScan={() => {
          setScannedBookResult(null);
          setIsScannerOpen(true);
        }}
        onOpenManualInput={() => {
          setScannedBookResult(null);
          setManualTab('isbn');
        }}
      />

      {/* "Knihovna" Library View Modal */}
      <LibraryModal
        isOpen={isLibraryOpen}
        books={libraryBooks}
        onClose={() => setIsLibraryOpen(false)}
        onSelectBook={(book) => setSelectedBookForDetail(book)}
        onDeleteBook={handleDeleteBook}
        onStartScan={() => setIsScannerOpen(true)}
        onOpenManualInput={setManualTab}
      />

      {/* Book Detail Modal (from Library) */}
      <BookDetailModal
        isOpen={!!selectedBookForDetail}
        book={selectedBookForDetail}
        onClose={() => setSelectedBookForDetail(null)}
        onDeleteBook={handleDeleteBook}
        onUpdateBook={handleUpdateBook}
      />
    </>
  );
}
