'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { useSiteConfig } from '@/lib/SiteConfigContext';

const DEFAULT_ADDRESS =
  'TA-118/3, Gulshan Badda Link Road, Behind PRAN Center, Dhaka, Bangladesh.';

const EMBED_MAP_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d58410.112256489105!2d90.38631185025547!3d23.796114764268896!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c702f4e46a0d%3A0xafb05b7eb16bb37d!2sSheba%20Travels%20International!5e0!3m2!1sen!2sbd!4v1795731209557!5m2!1sen!2sbd';

export default function Footer() {
  const { lang } = useLanguage();
  const { config, hydrated } = useSiteConfig();

  const [apiFooterData, setApiFooterData] = useState(null);

  useEffect(() => {
    fetch('/backend/admin/data')
      .then((res) => res.json())
      .then((data) => {
        if (data) setApiFooterData(data);
      })
      .catch(() => {});
  }, []);

  const adminFooter = config?.footer || {};

  const officeAddress =
    (hydrated && adminFooter.address) ||
    apiFooterData?.footer?.address ||
    DEFAULT_ADDRESS;

  const hotline =
    (hydrated && adminFooter.hotline) ||
    apiFooterData?.footer?.hotline ||
    '+8801679091773';

  const email =
    (hydrated && adminFooter.email) ||
    apiFooterData?.footer?.email ||
    'info@shebatravels.net';

  const whatsappNumber =
    (hydrated && adminFooter.whatsappNumber) ||
    apiFooterData?.whatsappNumber ||
    '+8801679091773';

  const copyrightText =
    (hydrated && adminFooter.copyright) ||
    '© ২০২৬ Sheba Travels International. All rights reserved.';

  const companyLinks = Array.isArray(adminFooter.companyLinks) ? adminFooter.companyLinks : [];
  const usefulLinks = Array.isArray(adminFooter.usefulLinks) ? adminFooter.usefulLinks : [];
  const helpLinks = Array.isArray(adminFooter.helpLinks) ? adminFooter.helpLinks : [];
  const socials = adminFooter.socials || {};

  const whatsappMessage =
    lang === 'bn'
      ? 'আসসালামু আলাইকুম, আমি সেবা ট্রাভেলস ইন্টারন্যাশনাল থেকে প্যাকেজ ও ফ্লাইট সম্পর্কে জানতে চাই।'
      : 'Assalamu Alaikum, I would like to inquire about packages and flights at Sheba Travels International.';

  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <footer id="footer" className="robi-footer-section">
      <div className="container">
        <div className="robi-footer-grid">
          {/* Column 1: Logo, Address, Contact & Compact Embedded Map */}
          <div className="footer-col brand-col">
            <img
              src="/images/logo.png"
              alt="Sheba Travels International"
              className="robi-footer-logo"
            />
            <p className="robi-footer-address">{officeAddress}</p>
            <p className="robi-footer-contact">
              {lang === 'bn' ? 'হটলাইন:' : 'Hotline:'} {hotline}
            </p>
            {email && (
              <p className="robi-footer-contact">
                {lang === 'bn' ? 'ইমেইল:' : 'Email:'} {email}
              </p>
            )}

            {/* Very Short Embedded Google Map */}
            <div className="footer-mini-map-wrap">
              <iframe
                title="Sheba Travels International Office Map"
                src={EMBED_MAP_URL}
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                className="footer-mini-map"
              />
            </div>
          </div>

          {/* Column 2: Company */}
          <div className="footer-col">
            <h4>{lang === 'bn' ? 'কোম্পানি' : 'Company'}</h4>
            <ul>
              {companyLinks.map((item) => (
                <li key={item.id}>
                  <a href={item.href || '#'}>{lang === 'bn' ? item.labelBn : item.labelEn}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Useful Links */}
          <div className="footer-col">
            <h4>{lang === 'bn' ? 'দরকারী লিংক' : 'Useful Links'}</h4>
            <ul>
              {usefulLinks.map((item) => (
                <li key={item.id}>
                  <a href={item.href || '#'}>{lang === 'bn' ? item.labelBn : item.labelEn}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Help */}
          <div className="footer-col">
            <h4>{lang === 'bn' ? 'সহায়তা' : 'Help'}</h4>
            <ul>
              {helpLinks.map((item) => (
                <li key={item.id}>
                  <a href={item.href || '#'}>{lang === 'bn' ? item.labelBn : item.labelEn}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Socials */}
          <div className="footer-col">
            <h4>{lang === 'bn' ? 'সোশ্যাল মিডিয়া' : 'Socials'}</h4>
            <ul className="social-links-list">
              <li>
                <a href={socials.facebook || 'https://facebook.com'} target="_blank" rel="noreferrer">
                  <span className="social-icon fb">f</span> Facebook
                </a>
              </li>
              <li>
                <a href={socials.twitter || 'https://twitter.com'} target="_blank" rel="noreferrer">
                  <span className="social-icon tw">𝕏</span> Twitter/X
                </a>
              </li>
              <li>
                <a href={socials.instagram || 'https://instagram.com'} target="_blank" rel="noreferrer">
                  <span className="social-icon ig">📷</span> Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="robi-footer-bottom">
          <div className="footer-copyright">{copyrightText}</div>
          <div className="footer-policy-links">
            <a href="#">{lang === 'bn' ? 'প্রাইভেসি নোটিশ' : 'Privacy Notice'}</a>
            <a href="#">{lang === 'bn' ? 'শর্তাবলী' : 'Terms of Use'}</a>
            <a href="#">{lang === 'bn' ? 'কুকিজ পলিসি' : 'Cookies Policy'}</a>
            <a href="#">{lang === 'bn' ? 'সিকিউরিটি পলিসি' : 'Data Policy and Security'}</a>
            <a href="#">{lang === 'bn' ? 'এআই প্রিন্সিপলস' : 'AI Principles'}</a>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float whatsapp-float-img-btn"
        aria-label="WhatsApp Chat"
      >
        <img
          src="/images/whatsapp-icon.png"
          alt="WhatsApp"
          className="whatsapp-float-img"
        />
      </a>
    </footer>
  );
}
