'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

const DEFAULT_SLIDES = [
  {
    id: 1,
    bgImage: '/images/hero-kaaba.jpg',
    fallbackImage:
      'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1800&q=80',
    headingBn: 'ফিরে আসুন আপনার রবের দিকে',
    headingEn: 'Return Towards Your Lord',
    subtextBn:
      'আপনার এই সফর নিরাপদ ও সুন্দর রাখতে জয়েন করুন নেক্সট তাওয়াফ প্রোগ্রামে- একটি সেবা ট্রাভেলস এর উদ্যোগ',
    subtextEn:
      'To keep your journey safe and fulfilling, join the Next Tawaf Program — an initiative of Sheba Travels.',
  },
  {
    id: 2,
    bgImage: '/images/flight-promo.jpg',
    fallbackImage:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1800&q=80',
    headingBn: 'ঢাকা থেকে জেদ্দা, মদিনা ও বিশ্বজুড়ে সেরা এয়ারফেয়ার',
    headingEn: 'Best Airfares From Dhaka to Jeddah, Madinah & Beyond',
    subtextBn:
      'নির্ভরযোগ্য এয়ারলাইন টিকেটিং, ফ্লেক্সিবল তারিখ এবং ২৪/৭ কাস্টমার সাপোর্ট — সেবা ট্রাভেলস ইন্টারন্যাশনাল',
    subtextEn:
      'Reliable airline ticketing, flexible dates, and 24/7 traveler support — Sheba Travels International.',
  },
];

export default function Hero() {
  const { lang, setLang } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [siteData, setSiteData] = useState({
    whatsappNumber: '+8801679091773',
    hideHeroSection: false,
    heroSlides: DEFAULT_SLIDES,
  });

  useEffect(() => {
    fetch('/backend/admin/data')
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          const normalizedSlides =
            Array.isArray(data.heroSlides) && data.heroSlides.length > 0
              ? data.heroSlides.map((s, idx) => ({
                  ...DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length],
                  ...s,
                  headingBn:
                    s.headingBn ||
                    s.heading ||
                    DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length].headingBn,
                  headingEn:
                    s.headingEn ||
                    s.heading ||
                    DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length].headingEn,
                  subtextBn:
                    s.subtextBn ||
                    s.subtext ||
                    DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length].subtextBn,
                  subtextEn:
                    s.subtextEn ||
                    s.subtext ||
                    DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length].subtextEn,
                }))
              : DEFAULT_SLIDES;

          setSiteData((prev) => ({
            ...prev,
            ...data,
            heroSlides: normalizedSlides,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const slides = siteData.heroSlides?.length ? siteData.heroSlides : DEFAULT_SLIDES;

  useEffect(() => {
    if (isPaused || slides.length <= 1 || siteData.hideHeroSection) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused, slides.length, siteData.hideHeroSection]);

  if (siteData.hideHeroSection) {
    return null;
  }

  const safeIndex = activeSlide % slides.length;
  const currentSlide = slides[safeIndex];
  const whatsappUrl = `https://wa.me/${siteData.whatsappNumber || '8801711000000'}`;

  const navItems = [
    { label: lang === 'bn' ? 'হোম' : 'Home', href: '#' },
    { label: lang === 'bn' ? 'ফ্লাইট টিকেটিং' : 'Flight Ticketing', href: '#flight-ticketing' },
    { label: lang === 'bn' ? 'ওমরাহ বিল্ডার' : 'Umrah Builder', href: '#builder' },
    { label: lang === 'bn' ? 'ভিডিও ফুটেজ' : 'Videos', href: '#videos' },
  ];

  const bgUrl = currentSlide.bgImage || '/images/hero-kaaba.jpg';
  const fallbackBg =
    currentSlide.fallbackImage ||
    'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1800&q=80';

  return (
    <section
      className="kaaba-hero-wrapper"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top Bar */}
      <header className="kaaba-topbar">
        <div className="container kaaba-topbar-inner">
          <a href="#" className="kaaba-brand-lockup" aria-label="Sheba Travels International">
            {!logoError ? (
              <img
                src="/images/logo_white.png"
                alt="Sheba Travels International"
                className="kaaba-brand-img"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="kaaba-brand-text">
                <strong>Sheba Travels</strong>
                <span>I n t e r n a t i o n a l</span>
              </div>
            )}
          </a>

          <nav className="kaaba-center-nav" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="kaaba-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="kaaba-topbar-right">
            <div className="lang-switcher" role="group" aria-label="Language Switcher">
              <button
                type="button"
                className={`lang-btn ${lang === 'bn' ? 'active' : ''}`}
                onClick={() => setLang('bn')}
              >
                বাংলা
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>

            <a href="#footer" className="kaaba-top-contact-btn">
              {lang === 'bn' ? 'যোগাযোগ' : 'Contact Us'}
            </a>

            <button
              type="button"
              className="kaaba-mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="kaaba-mobile-menu">
            <div className="container kaaba-mobile-menu-inner">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <a href="#footer" onClick={() => setMobileMenuOpen(false)}>
                {lang === 'bn' ? 'যোগাযোগ' : 'Contact Us'}
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Auto-Sliding Hero Background + Left-Aligned Content */}
      <div
        key={currentSlide.id || safeIndex}
        className="kaaba-hero-stage hero-slide-fade"
        style={{
          backgroundImage: `linear-gradient(90deg, #020838 0%, rgba(3, 15, 78, 0.95) 38%, rgba(7, 30, 122, 0.42) 66%, rgba(7, 25, 98, 0.1) 100%), url('${bgUrl}'), url('${fallbackBg}')`,
        }}
      >
        <div className="container kaaba-hero-left-container">
          <div className="kaaba-hero-content">
            <h1 className="kaaba-main-heading">
              {lang === 'bn' ? currentSlide.headingBn : currentSlide.headingEn}
            </h1>

            <p className="kaaba-sub-copy">
              {lang === 'bn' ? currentSlide.subtextBn : currentSlide.subtextEn}
            </p>

            <div className="kaaba-cta-row">
              <a href="#flight-ticketing" className="kaaba-btn-solid">
                <span aria-hidden="true">✈</span>
                <span>{lang === 'bn' ? 'ফ্লাইট খুঁজুন' : 'Search Flight'}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="kaaba-btn-glass"
              >
                <span aria-hidden="true">📞</span>
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="kaaba-trust-strip">
              <div className="kaaba-trust-item">
                <span className="trust-ico" aria-hidden="true">
                  ♡
                </span>
                <span>700+ Clients</span>
              </div>

              <div className="kaaba-trust-item">
                <span className="trust-ico" aria-hidden="true">
                  👤
                </span>
                <span>Professional Team</span>
              </div>

              <div className="kaaba-trust-item">
                <span className="trust-ico" aria-hidden="true">
                  ✓
                </span>
                <span>Top Support</span>
              </div>

              <div className="kaaba-trust-item">
                <span className="trust-ico" aria-hidden="true">
                  🌐
                </span>
                <span>Global Service</span>
              </div>
            </div>

            {/* Auto Slider Controls */}
            {slides.length > 1 && (
              <div className="hero-auto-slider-bar">
                <div className="hero-slide-dots">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      className={`hero-dot-btn ${idx === safeIndex ? 'active' : ''}`}
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
                <div className="hero-slide-arrows">
                  <button
                    type="button"
                    className="hero-arrow-btn"
                    onClick={() =>
                      setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    aria-label="Previous Slide"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="hero-arrow-btn"
                    onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                    aria-label="Next Slide"
                  >
                    ›
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <svg
          className="kaaba-bottom-wave"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,48 C260,88 520,16 820,44 C1100,70 1290,32 1440,18 L1440,90 L0,90 Z"
            fill="#0016c4"
          />
        </svg>
      </div>
    </section>
  );
}
