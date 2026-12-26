'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

export default function WhatsAppFloat() {
  const { lang } = useLanguage();
  const [whatsappNumber, setWhatsappNumber] = useState('8801679091773');

  useEffect(() => {
    fetch('/backend/admin/data')
      .then((res) => res.json())
      .then((data) => {
        if (data?.whatsappNumber) {
          setWhatsappNumber(data.whatsappNumber);
        }
      })
      .catch(() => {});
  }, []);

  const message =
    lang === 'bn'
      ? 'আসসালামু আলাইকুম, আমি সেবা ট্রাভেলস ইন্টারন্যাশনাল থেকে প্যাকেজ ও ফ্লাইট সম্পর্কে জানতে চাই।'
      : 'Assalamu Alaikum, I would like to inquire about packages and flights at Sheba Travels International.';

  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float-btn"
      aria-label="Chat on WhatsApp"
      title={lang === 'bn' ? 'হোয়াটসঅ্যাপে যোগাযোগ করুন' : 'Chat on WhatsApp'}
    >
      <img
        src="/images/whatsapp-icon.png"
        alt="WhatsApp"
        className="whatsapp-float-img"
      />
    </a>
  );
}
