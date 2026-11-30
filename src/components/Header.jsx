import React from 'react';
import { LayoutGrid, Library } from 'lucide-react';
import mark from '../assets/bookstache-mark.png';

export default function Header({ libraryCount, onOpenLibrary }) {
  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <a className="wordmark" href="#prehled" aria-label="BookStache – přehled">
          <img src={mark} width="39" height="39" alt="" />
          <span>Book<em>Stache</em></span>
        </a>
        <nav className="header-nav" aria-label="Hlavní navigace">
          <a className="nav-item current" href="#prehled" aria-current="page">
            <LayoutGrid aria-hidden="true" /><span>Přehled</span>
          </a>
          <button className="nav-item" onClick={onOpenLibrary}>
            <Library aria-hidden="true" /><span>Knihovna</span>
            <span className="nav-count">{libraryCount}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
