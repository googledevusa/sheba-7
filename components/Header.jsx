'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { useSiteConfig } from '@/lib/SiteConfigContext';

export default function Header() {
  const { lang, setLang } = useLanguage();
  const { config } = useSiteConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const header = config?.header || {};
  const brandText =
    lang === 'bn'
      ? header.brandBn || 'নেক্সট তাওয়াফ'
      : header.brandEn || 'Next Tawaf';
  const ctaText =
    lang === 'bn'
      ? header.ctaBn || 'প্যাকেজ সাজান'
      : header.ctaEn || 'Build Package';
  const menuItems = Array.isArray(header.menuItems) ? header.menuItems : [];

  return (
    <header className="site-header">
      <div className="container header-inner">
        {/* Brand */}
        <a href="/" className="header-brand" onClick={() => setMobileMenuOpen(false)}>
          <span className="header-brand-badge" aria-hidden="true">
            🕋
          </span>
          <span className="header-brand-name">{brandText}</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="header-nav" aria-label="Primary Navigation">
          {menuItems.map((item) => (
            <a key={item.id} href={item.href || '#'} className="header-nav-link">
              {lang === 'bn' ? item.labelBn : item.labelEn}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="header-actions">
          <button
            type="button"
            className="lang-toggle-btn"
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
          >
            {lang === 'bn' ? 'English' : 'বাংলা'}
          </button>

          <a href="#builder" className="header-cta-btn">
            {ctaText}
          </a>

          <button
            type="button"
            className="header-mobile-toggle"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="header-mobile-drawer">
          <div className="container header-mobile-drawer-inner">
            {menuItems.map((item) => (
              <a
                key={item.id}
                href={item.href || '#'}
                className="header-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {lang === 'bn' ? item.labelBn : item.labelEn}
              </a>
            ))}
            <a
              href="#builder"
              className="header-cta-btn header-mobile-cta"
              onClick={() => setMobileMenuOpen(false)}
            >
              {ctaText}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}