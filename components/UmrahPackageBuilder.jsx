'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

const STEPS = [
  { id: 1, bn: 'মেয়াদ ও হোটেল', en: 'Duration & Hotels' },
  { id: 2, bn: 'যাতায়াত ও জিয়ারাহ', en: 'Transport & Ziyarah' },
  { id: 3, bn: 'যাত্রী ও নিশ্চিতকরণ', en: 'Travelers & Confirm' },
];

const MAKKAH_HOTELS = [
  {
    id: 'swissotel',
    bn: 'সুইসোটেল মক্কা (৫★ — হারাম থেকে ৫০মি)',
    en: 'Swissotel Makkah (5★ — 50m to Haram)',
    perNight: 14500,
  },
  {
    id: 'pullman',
    bn: 'পুলম্যান জমজম মক্কা (৫★ — হারাম থেকে ১০০মি)',
    en: 'Pullman ZamZam Makkah (5★ — 100m to Haram)',
    perNight: 12000,
  },
  {
    id: 'emaar',
    bn: 'ইমার গ্র্যান্ড হোটেল (৩★ — ৪৫০মি)',
    en: 'Emaar Grand Hotel (3★ — 450m)',
    perNight: 5500,
  },
];

const MADINAH_HOTELS = [
  {
    id: 'oberoi',
    bn: 'দ্য ওবেরয় মদিনা (৫★ — মসজিদে নববীর সামনে)',
    en: 'The Oberoi Madinah (5★ — Front of Masjid Nabawi)',
    perNight: 13000,
  },
  {
    id: 'movenpick',
    bn: 'আনোয়ার আল মদিনা মুভেনপিক (৫★ — ১০০মি)',
    en: 'Anwar Al Madinah Mövenpick (5★ — 100m)',
    perNight: 9500,
  },
  {
    id: 'saja',
    bn: 'সাজা আল মদিনা (৩★ — ৩৫০মি)',
    en: 'Saja Al Madinah (3★ — 350m)',
    perNight: 4800,
  },
];

const TRANSPORT_OPTIONS = [
  {
    id: 'gmc',
    bn: 'প্রাইভেট জিএমসি / এসইউভি ট্রান্সফার',
    en: 'Private GMC / SUV Transfer',
    perPerson: 18000,
  },
  {
    id: 'coaster',
    bn: 'শেয়ার্ড ভিআইপি কোস্টার / বাস',
    en: 'Shared VIP Coaster / Bus',
    perPerson: 6500,
  },
  {
    id: 'train',
    bn: 'হারামাইন হাই-স্পিড ট্রেন + ট্রান্সফার',
    en: 'Haramain High-Speed Train + Transfer',
    perPerson: 14500,
  },
];

export default function CustomPackageBuilder() {
  const { lang } = useLanguage();
  const isBn = lang !== 'en';

  const [step, setStep] = useState(1);
  const [durationDays, setDurationDays] = useState(14);
  const [makkahHotelId, setMakkahHotelId] = useState('pullman');
  const [madinahHotelId, setMadinahHotelId] = useState('movenpick');
  const [transportId, setTransportId] = useState('coaster');
  const [ziyarahAndMuallim, setZiyarahAndMuallim] = useState(true);
  const [visaIncluded, setVisaIncluded] = useState(true);
  const [travelers, setTravelers] = useState(1);

  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const makkahObj =
    MAKKAH_HOTELS.find((h) => h.id === makkahHotelId) || MAKKAH_HOTELS[0];
  const madinahObj =
    MADINAH_HOTELS.find((h) => h.id === madinahHotelId) || MADINAH_HOTELS[0];
  const transportObj =
    TRANSPORT_OPTIONS.find((t) => t.id === transportId) || TRANSPORT_OPTIONS[0];

  const nightsMakkah = Math.max(3, Math.round(durationDays * 0.6));
  const nightsMadinah = Math.max(2, durationDays - nightsMakkah);

  const baseAirTicket = 78000;
  const visaFee = visaIncluded ? 18500 : 0;
  const ziyarahFee = ziyarahAndMuallim ? 8500 : 0;
  const hotelCostPerPerson = Math.round(
    (nightsMakkah * makkahObj.perNight + nightsMadinah * madinahObj.perNight) / 2
  );

  const pricePerPerson =
    Math.round(
      (baseAirTicket +
        visaFee +
        ziyarahFee +
        hotelCostPerPerson +
        transportObj.perPerson) /
        100
    ) * 100;

  const totalPackageCost = pricePerPerson * Math.max(1, Number(travelers) || 1);

  const formatBDT = (amount) =>
    `৳${Number(amount || 0).toLocaleString('en-US')}`;

  const handleBookingSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!contact.name.trim() || !contact.phone.trim()) {
      setSubmitError(
        isBn
          ? 'অনুগ্রহ করে আপনার পূর্ণ নাম এবং মোবাইল নম্বর দিন।'
          : 'Please enter your full name and phone number.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/backend/send-umrah-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang: isBn ? 'bn' : 'en',
          contact: {
            name: contact.name.trim(),
            phone: contact.phone.trim(),
            email: contact.email.trim(),
            notes: contact.notes.trim(),
          },
          umrahData: {
            packageName: `Custom ${durationDays}-Day Umrah Package`,
            durationDays,
            travelers,
            makkahHotel: makkahObj.en,
            madinahHotel: madinahObj.en,
            transportType: `${transportObj.en}${
              ziyarahAndMuallim ? ' + Ziyarah & Muallim' : ''
            }`,
            visaIncluded,
            pricePerPerson,
            totalPackageCost,
          },
        }),
      });

      const data = await res.json();
      if (
        !res.ok ||
        !data.success ||
        data.saved !== true ||
        data.emailSent !== true
      ) {
        throw new Error(
          data.error ||
            (isBn
              ? 'বুকিং অনুরোধ সংরক্ষণ বা ইমেইল পাঠাতে সমস্যা হয়েছে।'
              : 'Failed to save Umrah booking or send email.')
        );
      }

      setSubmitSuccess(
        isBn
          ? `ধন্যবাদ ${contact.name}! আপনার কাস্টম ওমরাহ প্যাকেজ অনুরোধ (${formatBDT(
              totalPackageCost
            )}) সংরক্ষিত হয়েছে (রেফারেন্স: ${
              data.referenceCode
            })। আমরা শীঘ্রই ${contact.phone} নম্বরে যোগাযোগ করব।`
          : `Thank you ${contact.name}! Your custom Umrah package request (${formatBDT(
              totalPackageCost
            )}) has been saved (Ref: ${
              data.referenceCode
            }). We will contact you shortly at ${contact.phone}.`
      );
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="umrah-builder" className="builder-section">
      <div className="container">
        <div className="builder-card">
          <div className="builder-top">
            <div>
              <span className="builder-badge">
                {isBn ? 'কাস্টম ওমরাহ প্যাকেজ বিল্ডার' : 'CUSTOM UMRAH BUILDER'}
              </span>
              <h2>
                {isBn
                  ? 'আপনার পছন্দমতো ওমরাহ প্যাকেজ তৈরি করুন'
                  : 'Build Your Custom Umrah Package'}
              </h2>
            </div>

            <div className="live-price-pill">
              <span>{isBn ? 'সর্বমোট আনুমানিক খরচ' : 'Estimated Total'}</span>
              <strong>{formatBDT(totalPackageCost)}</strong>
              <small>
                {formatBDT(pricePerPerson)}{' '}
                {isBn ? `/ জনপ্রতি (${travelers} জন)` : `/ person (${travelers} pax)`}
              </small>
            </div>
          </div>

          <div className="step-bar">
            {STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`step-pill ${step === s.id ? 'active' : ''} ${
                  step > s.id ? 'done' : ''
                }`}
                onClick={() => setStep(s.id)}
              >
                <span>{s.id}</span>
                <strong>{isBn ? s.bn : s.en}</strong>
              </button>
            ))}
          </div>

          {step === 1 && (
            <div className="step-body">
              <div className="field-block">
                <label>
                  {isBn
                    ? `প্যাকেজের মেয়াদ নির্বাচন করুন: ${durationDays} দিন (মক্কা ${nightsMakkah} রাত, মদিনা ${nightsMadinah} রাত)`
                    : `Select Package Duration: ${durationDays} Days (Makkah ${nightsMakkah}N, Madinah ${nightsMadinah}N)`}
                </label>
                <div className="duration-choices">
                  {[7, 10, 14, 21].map((days) => (
                    <button
                      key={days}
                      type="button"
                      className={`choice-chip ${
                        durationDays === days ? 'selected' : ''
                      }`}
                      onClick={() => setDurationDays(days)}
                    >
                      {days} {isBn ? 'দিন' : 'Days'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="two-col">
                <div className="field-block">
                  <label>{isBn ? 'মক্কা হোটেল' : 'Makkah Hotel'}</label>
                  <select
                    value={makkahHotelId}
                    onChange={(e) => setMakkahHotelId(e.target.value)}
                  >
                    {MAKKAH_HOTELS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {isBn ? h.bn : h.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-block">
                  <label>{isBn ? 'মদিনা হোটেল' : 'Madinah Hotel'}</label>
                  <select
                    value={madinahHotelId}
                    onChange={(e) => setMadinahHotelId(e.target.value)}
                  >
                    {MADINAH_HOTELS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {isBn ? h.bn : h.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="wizard-nav end">
                <button
                  type="button"
                  className="btn-next"
                  onClick={() => setStep(2)}
                >
                  {isBn ? 'পরবর্তী ধাপ →' : 'Next Step →'}
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-body">
              <div className="field-block">
                <label>
                  {isBn ? 'সৌদি আরবে যাতায়াত ব্যবস্থা' : 'Saudi Transport Option'}
                </label>
                <div className="transport-grid">
                  {TRANSPORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`transport-card ${
                        transportId === opt.id ? 'selected' : ''
                      }`}
                      onClick={() => setTransportId(opt.id)}
                    >
                      <strong>{isBn ? opt.bn : opt.en}</strong>
                      <span>+{formatBDT(opt.perPerson)} / pax</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="addons-row">
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={visaIncluded}
                    onChange={(e) => setVisaIncluded(e.target.checked)}
                  />
                  <span>
                    {isBn
                      ? 'ওমরাহ ভিসা ও হেলথ ইনস্যুরেন্স অন্তর্ভুক্ত'
                      : 'Include Umrah Visa & Health Insurance'}
                  </span>
                </label>

                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={ziyarahAndMuallim}
                    onChange={(e) => setZiyarahAndMuallim(e.target.checked)}
                  />
                  <span>
                    {isBn
                      ? 'মক্কা-মদিনা জিয়ারাহ ও অভিজ্ঞ মুয়াল্লিম গাইড'
                      : 'Makkah-Madinah Ziyarah & Experienced Muallim Guide'}
                  </span>
                </label>
              </div>

              <div className="wizard-nav">
                <button
                  type="button"
                  className="btn-prev"
                  onClick={() => setStep(1)}
                >
                  {isBn ? '← পূর্ববর্তী ধাপ' : '← Previous Step'}
                </button>
                <button
                  type="button"
                  className="btn-next"
                  onClick={() => setStep(3)}
                >
                  {isBn ? 'পরবর্তী ধাপ →' : 'Next Step →'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="step-body">
              <div className="traveler-box">
                <div>
                  <strong>{isBn ? 'মোট যাত্রী সংখ্যা' : 'Total Travelers'}</strong>
                  <p>
                    {isBn
                      ? 'শুধুমাত্র জনপ্রতি ধাপগুলোর সাথে যাত্রী সংখ্যা গুণ হবে (হোটেল, রুম, যাতায়াত, জিয়ারাহ ও মুয়াল্লিম এককালীন)'
                      : 'Per-person package costs multiply by traveler count'}
                  </p>
                </div>

                <div className="stepper">
                  <button
                    type="button"
                    onClick={() => setTravelers((prev) => Math.max(1, prev - 1))}
                  >
                    −
                  </button>
                  <span>{travelers}</span>
                  <button
                    type="button"
                    onClick={() => setTravelers((prev) => Math.min(50, prev + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="contact-card">
                <h3>
                  {isBn
                    ? 'যাত্রীর যোগাযোগের তথ্য'
                    : 'Passenger Contact Information'}
                </h3>
                <p className="contact-sub">
                  {isBn
                    ? 'আপনার নির্বাচিত প্যাকেজের বিস্তারিত ও বুকিং নিশ্চিত করতে তথ্য দিন।'
                    : 'Provide your details to receive your custom package summary and confirm booking.'}
                </p>

                <div className="two-col">
                  <div className="field-block">
                    <label>{isBn ? 'পূর্ণ নাম *' : 'Full Name *'}</label>
                    <input
                      type="text"
                      required
                      placeholder={isBn ? 'আপনার পূর্ণ নাম' : 'Your full name'}
                      value={contact.name}
                      onChange={(e) =>
                        setContact({ ...contact, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="field-block">
                    <label>
                      {isBn
                        ? 'মোবাইল / হোয়াটসঅ্যাপ নম্বর *'
                        : 'Mobile / WhatsApp Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      value={contact.phone}
                      onChange={(e) =>
                        setContact({ ...contact, phone: e.target.value })
                      }
                    />
                  </div>

                  <div className="field-block">
                    <label>{isBn ? 'ইমেইল ঠিকানা' : 'Email Address'}</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={contact.email}
                      onChange={(e) =>
                        setContact({ ...contact, email: e.target.value })
                      }
                    />
                  </div>

                  <div className="field-block">
                    <label>
                      {isBn ? 'বিশেষ অনুরোধ (ঐচ্ছিক)' : 'Special Request (Optional)'}
                    </label>
                    <input
                      type="text"
                      placeholder={
                        isBn
                          ? 'যেমন: সম্ভাব্য যাত্রার তারিখ বা রুমের ধরন'
                          : 'e.g., Preferred travel month or room type'
                      }
                      value={contact.notes}
                      onChange={(e) =>
                        setContact({ ...contact, notes: e.target.value })
                      }
                    />
                  </div>
                </div>

                {submitError && <div className="alert-error">{submitError}</div>}
                {submitSuccess && (
                  <div className="alert-success">{submitSuccess}</div>
                )}
              </div>

              <div className="wizard-nav">
                <button
                  type="button"
                  className="btn-prev"
                  onClick={() => setStep(2)}
                >
                  {isBn ? '← পূর্ববর্তী ধাপ' : '← Previous Step'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .builder-section {
          padding: 36px 0;
        }
        .builder-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
        }
        .builder-top {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 20px;
        }
        .builder-badge {
          display: inline-block;
          font-size: 0.75rem;
          font-weight: 700;
          color: #1d5ce6;
          background: #eff6ff;
          padding: 4px 10px;
          border-radius: 999px;
          margin-bottom: 6px;
        }
        .builder-top h2 {
          margin: 0;
          font-size: 1.45rem;
          color: #0f172a;
        }
        .live-price-pill {
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          padding: 10px 16px;
          text-align: right;
        }
        .live-price-pill span {
          display: block;
          font-size: 0.78rem;
          color: #475569;
        }
        .live-price-pill strong {
          display: block;
          font-size: 1.35rem;
          color: #0267c1;
        }
        .live-price-pill small {
          font-size: 0.76rem;
          color: #64748b;
        }
        .step-bar {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-bottom: 22px;
        }
        .step-pill {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          cursor: pointer;
          text-align: left;
        }
        .step-pill span {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #e2e8f0;
          font-weight: 700;
          font-size: 0.85rem;
        }
        .step-pill.active {
          border-color: #0267c1;
          background: #eff6ff;
        }
        .step-pill.active span,
        .step-pill.done span {
          background: #0267c1;
          color: #ffffff;
        }
        .field-block {
          margin-bottom: 14px;
        }
        .field-block label {
          display: block;
          font-size: 0.88rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 6px;
        }
        .field-block input,
        .field-block select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          font-size: 0.94rem;
        }
        .duration-choices {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .choice-chip {
          padding: 10px 18px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }
        .choice-chip.selected {
          background: #0267c1;
          color: #ffffff;
          border-color: #0267c1;
        }
        .two-col {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }
        .transport-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .transport-card {
          padding: 14px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          text-align: left;
          cursor: pointer;
        }
        .transport-card strong {
          display: block;
          margin-bottom: 4px;
          color: #0f172a;
        }
        .transport-card span {
          font-size: 0.84rem;
          color: #0267c1;
          font-weight: 600;
        }
        .transport-card.selected {
          border-color: #0267c1;
          background: #eff6ff;
        }
        .addons-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin: 14px 0;
        }
        .checkbox-card {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #f8fafc;
          font-weight: 600;
          cursor: pointer;
        }
        .traveler-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          background: #f1f5f9;
          border-radius: 14px;
          padding: 16px 18px;
          margin-bottom: 18px;
        }
        .traveler-box strong {
          font-size: 1.05rem;
          color: #0f172a;
        }
        .traveler-box p {
          margin: 4px 0 0;
          font-size: 0.85rem;
          color: #64748b;
        }
        .stepper {
          display: inline-flex;
          align-items: center;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          overflow: hidden;
        }
        .stepper button {
          width: 38px;
          height: 38px;
          border: none;
          background: transparent;
          font-size: 1.2rem;
          font-weight: 700;
          color: #0267c1;
          cursor: pointer;
        }
        .stepper span {
          min-width: 38px;
          text-align: center;
          font-weight: 700;
        }
        .contact-card {
          border: 1px solid #cbd5e1;
          border-radius: 14px;
          padding: 18px;
          background: #ffffff;
        }
        .contact-card h3 {
          margin: 0 0 4px;
          font-size: 1.15rem;
          color: #0f172a;
        }
        .contact-sub {
          margin: 0 0 14px;
          font-size: 0.88rem;
          color: #475569;
        }
        .alert-success {
          margin: 12px 0;
          padding: 12px 14px;
          border-radius: 10px;
          background: #ecfdf5;
          border: 1px solid #86efac;
          color: #166534;
          font-size: 0.9rem;
          line-height: 1.5;
        }
        .alert-error {
          margin: 12px 0;
          padding: 12px 14px;
          border-radius: 10px;
          background: #fef2f2;
          border: 1px solid #fca5a5;
          color: #b91c1c;
          font-size: 0.9rem;
        }
        .wizard-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-top: 18px;
          padding-top: 14px;
          border-top: 1px solid #e2e8f0;
        }
        .wizard-nav.end {
          justify-content: flex-end;
        }
        .btn-prev {
          padding: 10px 16px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          background: #f1f5f9;
          color: #1e293b;
          font-weight: 700;
          cursor: pointer;
        }
        .btn-next,
        .btn-confirm-package {
          padding: 11px 20px;
          border-radius: 10px;
          border: none;
          background: #0267c1;
          color: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }
        .btn-confirm-package:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        @media (max-width: 768px) {
          .step-bar,
          .two-col,
          .transport-grid,
          .addons-row {
            grid-template-columns: 1fr;
          }
          .traveler-box {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </section>
  );
}
