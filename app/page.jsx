'use client';

import Hero from '@/components/Hero';
import TravelSearchSection from '@/components/TravelSearchSection';
import Builder from '@/components/Builder';
import Videos from '@/components/Videos';
import Footer from '@/components/Footer';
import { PACKAGES } from '@/lib/data';
import { useLanguage } from '@/lib/LanguageContext';
import { useSiteConfig } from '@/lib/SiteConfigContext';

const BANNER_THEMES = ['emerald', 'royal', 'gold'];

export default function HomePage() {
  const { lang } = useLanguage();
  const { config, hydrated } = useSiteConfig();

  const staticUmrahPackages = PACKAGES.filter((p) => p.type === 'umrah');
  const adminPackages = Array.isArray(config?.umrahPackages) ? config.umrahPackages : [];

  const cleanBullet = (str) => String(str || '').replace(/^[#•\-*]+\s*/, '').trim();

  const normalizedAdminPackages = adminPackages.map((pkg, idx) => {
    const formattedPrice = `৳${Number(pkg.price || 0).toLocaleString('en-US')}`;

    const featuresBn = [
      cleanBullet(pkg.makkahHotelBn),
      cleanBullet(pkg.madinahHotelBn),
      ...(pkg.highlightsBn
        ? pkg.highlightsBn
            .split(/[,•|]+/)
            .map(cleanBullet)
            .filter(Boolean)
        : []),
    ].filter(Boolean);

    const featuresEn = [
      cleanBullet(pkg.makkahHotelEn),
      cleanBullet(pkg.madinahHotelEn),
      ...(pkg.highlightsEn
        ? pkg.highlightsEn
            .split(/[,•|]+/)
            .map(cleanBullet)
            .filter(Boolean)
        : []),
    ].filter(Boolean);

    return {
      id: pkg.id,
      isFeatured: pkg.isFeatured !== undefined ? Boolean(pkg.isFeatured) : idx === 1,
      bannerTheme: pkg.bannerTheme || BANNER_THEMES[idx % BANNER_THEMES.length],
      bannerHeading: {
        bn: pkg.durationBn || '৭ রাত / ৮ দিন',
        en: pkg.durationEn || '7 Nights / 8 Days',
      },
      bannerNote: {
        bn: pkg.bannerNoteBn || 'মক্কা ও মদিনা পূর্ণাঙ্গ সফর',
        en: pkg.bannerNoteEn || 'Complete Makkah & Madinah Journey',
      },
      tierBadge: {
        bn: pkg.badgeBn || 'ওমরাহ',
        en: pkg.badgeEn || 'Umrah',
      },
      categoryLabel: {
        bn: pkg.categoryLabelBn || 'ওমরাহ প্যাকেজ',
        en: pkg.categoryLabelEn || 'Umrah Package',
      },
      durationLabel: {
        bn: pkg.durationBn || '৭ রাত / ৮ দিন',
        en: pkg.durationEn || '7 Nights / 8 Days',
      },
      title: {
        bn: pkg.titleBn || pkg.titleEn,
        en: pkg.titleEn || pkg.titleBn,
      },
      subtitle: {
        bn: cleanBullet(pkg.subtitleBn ?? pkg.makkahHotelBn ?? ''),
        en: cleanBullet(pkg.subtitleEn ?? pkg.makkahHotelEn ?? ''),
      },
      features: {
        bn: featuresBn.length ? featuresBn : ['ওমরাহ ভিসা, হোটেল ও ট্রান্সফার অন্তর্ভুক্ত'],
        en: featuresEn.length ? featuresEn : ['Umrah visa, hotel & transfers included'],
      },
      price: {
        bn: formattedPrice,
        en: formattedPrice,
      },
      priceLabel: {
        bn: pkg.priceLabelBn || 'প্যাকেজ মূল্য (জনপ্রতি)',
        en: pkg.priceLabelEn || 'Starting per person',
      },
      ctaText: {
        bn: pkg.ctaBn || 'বুকিং করুন →',
        en: pkg.ctaEn || 'Book Now →',
      },
      ctaHref: pkg.ctaHref || '#builder',
    };
  });

  const umrahPackages = hydrated ? normalizedAdminPackages : staticUmrahPackages;

  return (
    <main>
      <Hero />
      <TravelSearchSection />

      {/* Lucrative Umrah Packages Section (Synced with Admin Panel) */}
      <section id="packages" className="pkg-showcase-section">
        <div className="container">
          <div className="pkg-section-intro">
            <span className="pkg-eyebrow">
              {lang === 'bn' ? '🕋 পবিত্র ওমরাহ প্যাকেজসমূহ' : '🕋 SACRED UMRAH PACKAGES'}
            </span>
            <h2>
              {lang === 'bn'
                ? 'আপনার বাজেট ও স্বাচ্ছন্দ্য অনুযায়ী সেরা ওমরাহ প্যাকেজ'
                : 'Choose Your Ideal Umrah Package'}
            </h2>
            <p>
              {lang === 'bn'
                ? 'হারাম শরীফের নিকটবর্তী মানসম্মত হোটেল, অভিজ্ঞ মুয়াল্লিম ও নির্ভরযোগ্য ফ্লাইট সেবাসহ'
                : 'Featuring Haram-proximity hotels, experienced Muallim guidance, and seamless flights'}
            </p>
          </div>

          <div className="pkg-toggle-wrap">
            <div className="pkg-toggle-bar">
              <button type="button" className="pkg-tab-btn active">
                <span>{lang === 'bn' ? 'সকল ওমরাহ প্যাকেজ' : 'All Umrah Packages'}</span>
                <span className="count-badge">{umrahPackages.length}</span>
              </button>
            </div>
          </div>

          <div className="pkg-cards-grid">
            {umrahPackages.map((pkg, index) => {
              const theme = pkg.bannerTheme || BANNER_THEMES[index % BANNER_THEMES.length];
              const isHighlighted = Boolean(pkg.isFeatured);

              const badgeText = pkg.tierBadge?.[lang] || '';
              const headingText = pkg.bannerHeading?.[lang] || pkg.durationLabel?.[lang] || '';
              const noteText = pkg.bannerNote?.[lang] || '';
              const categoryText =
                pkg.categoryLabel?.[lang] || (lang === 'bn' ? 'ওমরাহ প্যাকেজ' : 'Umrah Package');
              const durationText = pkg.durationLabel?.[lang] || '';
              const titleText = pkg.title?.[lang] || '';
              const subtitleText = pkg.subtitle?.[lang] || '';
              const featuresList = Array.isArray(pkg.features?.[lang]) ? pkg.features[lang] : [];
              const priceLabelText =
                pkg.priceLabel?.[lang] ||
                (lang === 'bn' ? 'প্যাকেজ মূল্য (জনপ্রতি)' : 'Starting per person');
              const priceText = pkg.price?.[lang] || '';
              const ctaLabelText =
                pkg.ctaText?.[lang] || (lang === 'bn' ? 'বুকিং করুন →' : 'Book Now →');
              const ctaLink = pkg.ctaHref || '#builder';

              return (
                <article
                  key={pkg.id}
                  className={`pkg-detail-card ${isHighlighted ? 'is-featured-card' : ''}`}
                >
                  <div className={`pkg-card-banner theme-${theme}`}>
                    <div className="banner-pattern-overlay" aria-hidden="true" />
                    <div className="banner-top-pills">
                      {badgeText && <span className="banner-glass-pill">{badgeText}</span>}
                      <span className="banner-kaaba-icon" aria-hidden="true">
                        ✦
                      </span>
                    </div>

                    <div className="banner-text-center">
                      <h4>{headingText}</h4>
                      {noteText && <p className="banner-sub">{noteText}</p>}
                    </div>
                  </div>

                  <div className="pkg-detail-body">
                    <div className="meta-split-row">
                      <span className="meta-cat">{categoryText}</span>
                      <span className="meta-dur">🕒 {durationText}</span>
                    </div>

                    <h3 className="pkg-bangla-title">{titleText}</h3>
                    {subtitleText && <p className="pkg-bangla-sub">{subtitleText}</p>}

                    <div className="pkg-divider" />

                    <ul className="pkg-check-list">
                      {featuresList.map((feat, idx) => (
                        <li key={idx}>
                          <span className="check-dot">✓</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pkg-price-footer">
                      <div className="price-stack">
                        <span className="starting-label">{priceLabelText}</span>
                        <strong className="price-amount">{priceText}</strong>
                      </div>

                      <a href={ctaLink} className="pkg-select-link">
                        {ctaLabelText}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <Builder />
      <Videos />
      <Footer />

      <style jsx>{`
        .pkg-showcase-section {
          padding: 72px 0;
          background: linear-gradient(180deg, #f4f7fb 0%, #ffffff 100%);
        }

        .pkg-section-intro {
          text-align: center;
          max-width: 680px;
          margin: 0 auto 24px;
        }

        .pkg-eyebrow {
          display: inline-block;
          background: #ecfdf5;
          color: #047857;
          border: 1px solid #a7f3d0;
          font-size: 0.8rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          padding: 6px 14px;
          border-radius: 999px;
          margin-bottom: 10px;
        }

        .pkg-section-intro h2 {
          font-size: 1.95rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 8px;
        }

        .pkg-section-intro p {
          color: #475569;
          font-size: 0.96rem;
          margin: 0;
        }

        .pkg-toggle-wrap {
          display: flex;
          justify-content: center;
          margin-bottom: 32px;
        }

        .pkg-toggle-bar {
          display: inline-flex;
          background: #ffffff;
          padding: 6px;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        }

        .pkg-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: none;
          background: #0f172a;
          color: #ffffff;
          font-weight: 700;
          font-size: 0.9rem;
          padding: 8px 18px;
          border-radius: 999px;
          cursor: pointer;
        }

        .count-badge {
          background: #f59e0b;
          color: #0f172a;
          font-size: 0.78rem;
          font-weight: 800;
          padding: 2px 8px;
          border-radius: 999px;
        }

        .pkg-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 26px;
          align-items: stretch;
        }

        .pkg-detail-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 22px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        }

        .pkg-detail-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 22px 44px rgba(15, 23, 42, 0.12);
          border-color: #93c5fd;
        }

        .pkg-detail-card.is-featured-card {
          border: 2px solid #1d5ce6;
          box-shadow: 0 18px 40px rgba(29, 92, 230, 0.14);
        }

        .pkg-card-banner {
          position: relative;
          padding: 20px 22px 24px;
          color: #ffffff;
          overflow: hidden;
          min-height: 142px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .pkg-card-banner.theme-emerald {
          background: linear-gradient(135deg, #064e3b 0%, #047857 55%, #10b981 100%);
        }

        .pkg-card-banner.theme-royal {
          background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 52%, #2563eb 100%);
        }

        .pkg-card-banner.theme-gold {
          background: linear-gradient(135deg, #451a03 0%, #92400e 52%, #d97706 100%);
        }

        .banner-pattern-overlay {
          position: absolute;
          inset: 0;
          opacity: 0.16;
          background-image: radial-gradient(#ffffff 1.2px, transparent 1.2px),
            radial-gradient(#ffffff 1.2px, transparent 1.2px);
          background-size: 24px 24px;
          background-position: 0 0, 12px 12px;
          pointer-events: none;
        }

        .banner-top-pills {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .banner-glass-pill {
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(6px);
          border: 1px solid rgba(255, 255, 255, 0.35);
          color: #ffffff;
          font-size: 0.78rem;
          font-weight: 800;
          padding: 4px 12px;
          border-radius: 999px;
          letter-spacing: 0.02em;
        }

        .banner-kaaba-icon {
          font-size: 1.15rem;
          color: #fde68a;
        }

        .banner-text-center {
          position: relative;
          z-index: 1;
          margin-top: 14px;
        }

        .banner-text-center h4 {
          margin: 0 0 3px;
          font-size: 1.32rem;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.01em;
        }

        .banner-sub {
          margin: 0;
          font-size: 0.84rem;
          color: rgba(255, 255, 255, 0.88);
          font-weight: 500;
        }

        .pkg-detail-body {
          padding: 22px 24px 24px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .meta-split-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          margin-bottom: 10px;
        }

        .meta-cat {
          color: #1d5ce6;
          font-weight: 700;
        }

        .meta-dur {
          color: #334155;
          font-weight: 700;
          background: #f1f5f9;
          padding: 3px 10px;
          border-radius: 999px;
        }

        .pkg-bangla-title {
          font-size: 1.24rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.38;
          margin: 0 0 6px;
        }

        .pkg-bangla-sub {
          font-size: 0.88rem;
          color: #64748b;
          margin: 0;
          line-height: 1.45;
        }

        .pkg-divider {
          height: 1px;
          background: #f1f5f9;
          margin: 14px 0;
        }

        .pkg-check-list {
          list-style: none;
          padding: 0;
          margin: 0 0 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
        }

        .pkg-check-list li {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 0.91rem;
          color: #334155;
          line-height: 1.45;
        }

        .check-dot {
          width: 20px;
          height: 20px;
          min-width: 20px;
          border-radius: 50%;
          background: #dcfce7;
          color: #15803d;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 800;
          margin-top: 1px;
        }

        .pkg-price-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding-top: 16px;
          border-top: 1px dashed #cbd5e1;
          margin-top: auto;
        }

        .price-stack {
          display: flex;
          flex-direction: column;
        }

        .starting-label {
          font-size: 0.78rem;
          color: #64748b;
          font-weight: 600;
        }

        .price-amount {
          font-size: 1.48rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.2;
        }

        .pkg-select-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 11px 18px;
          border-radius: 12px;
          background: linear-gradient(135deg, #1d5ce6 0%, #0284c7 100%);
          color: #ffffff;
          font-size: 0.9rem;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 6px 16px rgba(29, 92, 230, 0.25);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .pkg-select-link:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(29, 92, 230, 0.34);
        }

        @media (max-width: 1024px) {
          .pkg-cards-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 680px) {
          .pkg-cards-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}