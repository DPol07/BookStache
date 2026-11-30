import React from 'react';
import { Barcode, BookOpen, NotebookPen, Search } from 'lucide-react';
import BookCoverImage from './BookCoverImage';
import librarian from '../assets/bookstache-librarian.webp';

const entryMethods = [
  { tab: 'isbn', icon: Barcode, title: 'Zadat ISBN', description: 'Dohledat knihu podle čísla ISBN.' },
  { tab: 'search', icon: Search, title: 'Vyhledat knihu', description: 'Hledat podle názvu nebo autora.' },
  { tab: 'manual', icon: NotebookPen, title: 'Přidat ručně', description: 'Vyplnit vlastní záznam o knize.' },
];

export default function MainScreen({ books, onStartScan, onOpenManualInput, onOpenLibrary, onSelectBook }) {
  return (
    <main className="page-width dashboard" id="prehled">
      <section className="reading-plate" aria-labelledby="home-title">
        <div className="plate-copy">
          <p className="plate-kicker">Osobní knižní katalog</p>
          <h1 id="home-title">Vaše knihy<br /><em>pod knírem.</em></h1>
          <p className="plate-intro">Naskenujte čárový kód knihy. BookStache dohledá její údaje a vy si ji uložíte do knihovny.</p>
          <button type="button" className="scan-button" onClick={onStartScan}>
            <span className="scan-mark" aria-hidden="true"><span className="stache" /></span>Naskenovat knihu
          </button>
        </div>
        <div className="plate-art" aria-hidden="true">
          <img src={librarian} alt="" width="1020" height="680" fetchPriority="high" />
        </div>
        <span className="plate-bookmark" aria-hidden="true" />
      </section>

      <section className="home-section" aria-labelledby="methods-title">
        <h2 id="methods-title">Přidat bez skeneru</h2>
        <div className="method-grid">
          {entryMethods.map(({ tab, icon: Icon, title, description }) => (
            <button type="button" className={`method-card method-${tab}`} key={tab} onClick={() => onOpenManualInput(tab)}>
              <span className="method-icon"><Icon aria-hidden="true" /></span>
              <span className="method-content">
                <span className="method-title">{title}</span>
                <span className="method-description">{description}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section shelf-section" aria-labelledby="shelf-title">
        <div className="section-heading">
          <h2 id="shelf-title">{books.length ? 'Nedávno přidané' : 'Moje knihovna'}</h2>
          {books.length > 0 && (
            <button type="button" className="shelf-link" onClick={onOpenLibrary}>Otevřít knihovnu</button>
          )}
        </div>
        {books.length === 0 ? (
          <div className="empty-shelf">
            <span className="catalogue-seal" aria-hidden="true"><span className="stache" /></span>
            <div>
              <h3>Zatím tu není žádná kniha</h3>
              <p>Jakmile přidáte první knihu, objeví se na této polici.</p>
            </div>
          </div>
        ) : (
          <ul className="recent-books">
            {books.slice(0, 3).map(book => (
              <li key={book.id}>
                <button type="button" className="recent-book" onClick={() => onSelectBook(book)}>
                  <span className="recent-cover" aria-hidden="true"><BookCoverImage book={book} size="thumb" /></span>
                  <span className="recent-text"><strong>{book.title}</strong><span>{book.author}</span></span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <footer className="page-footer">
        <BookOpen aria-hidden="true" /> Knihovna se ukládá v tomto prohlížeči.
      </footer>
    </main>
  );
}
