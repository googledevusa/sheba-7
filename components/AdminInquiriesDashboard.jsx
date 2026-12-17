'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import AdminUmrahOrderForm from '@/components/AdminUmrahOrderForm';

export default function AdminInquiriesDashboard({ initialTab = 'all', builderSteps = [] }) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [flights, setFlights] = useState([]);
  const [umrah, setUmrah] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCustomOrder, setShowCustomOrder] = useState(false);

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/inquiries?type=all', {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        const error = new Error(data?.error || 'Failed to load inquiries.');
        error.status = res.status;
        throw error;
      }
      setFlights(Array.isArray(data?.flights) ? data.flights : []);
      setUmrah(Array.isArray(data?.umrah) ? data.umrah : []);
      setError('');
    } catch (loadError) {
      setError(
        isBn
          ? loadError.status === 401
            ? 'অ্যাডমিন সেশন শেষ হয়েছে। আবার লগইন করুন।'
            : `বুকিং লোড হয়নি: ${loadError.message || 'ডেটাবেস সংযোগ পরীক্ষা করুন।'}`
          : loadError.message || 'Unable to load booking records.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, [isBn]);

  const handleStatusChange = async (source, id, status) => {
    try {
      const response = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, id, status }),
      });
      if (!response.ok) throw new Error('Failed to update booking status.');
      await loadInquiries();
    } catch (updateError) {
      setError(
        isBn
          ? 'বুকিংয়ের অবস্থা আপডেট করা যায়নি। আবার চেষ্টা করুন।'
          : updateError.message
      );
    }
  };

  const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;
  const formatItemCalculation = (item) => {
    if (item.isOneTime) {
      return item.durationMultiplier > 1
        ? `${formatBDT(item.unitPrice)} × ${item.durationMultiplier} ${isBn ? 'দিন' : 'days'}`
        : isBn
        ? 'এককালীন চার্জ'
        : 'Fixed charge';
    }

    return item.durationMultiplier > 1
      ? `${formatBDT(item.unitPrice)} × ${item.durationMultiplier} ${isBn ? 'দিন' : 'days'} × ${item.quantity} ${isBn ? 'জন' : 'travelers'} = ${formatBDT(item.lineTotal)}`
      : `${formatBDT(item.amountPerPerson)} × ${item.quantity} ${isBn ? 'জন' : 'travelers'} = ${formatBDT(item.lineTotal)}`;
  };

  const downloadInvoicePdf = (row) => {
    const popup = window.open('', '_blank');
    if (!popup) {
      setError(
        isBn
          ? 'ইনভয়েস খুলতে পারেনি। ব্রাউজারে পপ-আপ অনুমতি দিন।'
          : 'The invoice window was blocked. Allow pop-ups and try again.'
      );
      return;
    }

    const escapeHtml = (value) =>
      String(value ?? '').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character]);
    const snapshot = row.selected_data || {};
    const items = Array.isArray(snapshot.items) ? snapshot.items : [];
    const pricing = snapshot.pricing || {};
    const invoiceDate = row.created_at
      ? new Date(row.created_at).toLocaleDateString(isBn ? 'bn-BD' : 'en-GB')
      : new Date().toLocaleDateString(isBn ? 'bn-BD' : 'en-GB');
    const rowsHtml = items.length
      ? items
          .map(
            (item) => `
              <tr>
                <td>${escapeHtml(item.stepTitle)}</td>
                <td>${escapeHtml(item.optionLabel)}</td>
                <td>${escapeHtml(formatItemCalculation(item))}</td>
                <td class="amount">${escapeHtml(formatBDT(item.lineTotal))}</td>
              </tr>`
          )
          .join('')
      : `<tr><td colspan="4">${isBn ? 'এই পুরোনো বুকিংয়ের নির্বাচিত ধাপের বিস্তারিত সংরক্ষিত নেই।' : 'Detailed selected steps were not saved for this older booking.'}</td></tr>`;
    const title = isBn ? 'বুকিং ইনভয়েস' : 'Booking Invoice';
    const logoUrl = `${window.location.origin}/images/logo.png`;
    const html = `<!doctype html>
      <html lang="${isBn ? 'bn' : 'en'}">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${escapeHtml(title)} - ${escapeHtml(row.reference_code)}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          @page { size: A4; margin: 16mm; }
          * { box-sizing: border-box; }
          body { margin: 0; color: #172033; font: 12px/1.55 'Noto Sans Bengali', 'Plus Jakarta Sans', Arial, sans-serif; }
          .invoice { max-width: 900px; margin: 0 auto; }
          .toolbar { display: flex; justify-content: flex-end; margin-bottom: 16px; }
          .toolbar button { border: 0; border-radius: 7px; background: #1d5ce6; color: white; padding: 10px 16px; font-weight: 700; cursor: pointer; }
          header { display: flex; justify-content: space-between; gap: 20px; border-bottom: 2px solid #1d5ce6; padding-bottom: 16px; margin-bottom: 22px; }
          .brand-logo { display: block; width: 220px; max-width: 100%; height: auto; object-fit: contain; object-position: left center; margin: 2px 0 8px; }
          h1 { color: #1d5ce6; font-size: 24px; margin: 0 0 5px; }
          h2 { font-size: 15px; margin: 0 0 10px; }
          p { margin: 3px 0; }
          .muted { color: #64748b; }
          .meta { text-align: right; }
          .customer { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin: 18px 0 24px; }
          .box { border: 1px solid #dbe3ee; border-radius: 8px; padding: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #dbe3ee; padding: 8px; text-align: left; vertical-align: top; }
          th { background: #f1f5f9; }
          .amount { text-align: right; white-space: nowrap; font-weight: 700; }
          .totals { width: min(100%, 360px); margin: 18px 0 0 auto; }
          .total-row { display: flex; justify-content: space-between; gap: 20px; border-bottom: 1px solid #e2e8f0; padding: 7px 0; }
          .grand { color: #1d5ce6; font-size: 17px; font-weight: 800; border-top: 2px solid #1d5ce6; margin-top: 4px; }
          footer { color: #64748b; border-top: 1px solid #dbe3ee; margin-top: 28px; padding-top: 12px; }
          @media print { .no-print { display: none !important; } }
        </style>
      </head>
      <body>
        <main class="invoice">
          <div class="toolbar no-print"><button onclick="window.print()">${isBn ? 'PDF ডাউনলোড / প্রিন্ট' : 'Download PDF / Print'}</button></div>
          <header>
            <div><img class="brand-logo" src="${escapeHtml(logoUrl)}" alt="Sheba Travels International"><p class="muted">shebatravels.net</p></div>
            <div class="meta"><h1>${escapeHtml(title)}</h1><p><strong>${isBn ? 'রেফারেন্স' : 'Reference'}:</strong> ${escapeHtml(row.reference_code)}</p><p><strong>${isBn ? 'তারিখ' : 'Date'}:</strong> ${escapeHtml(invoiceDate)}</p></div>
          </header>
          <section class="customer">
            <div class="box"><h2>${isBn ? 'গ্রাহকের তথ্য' : 'Customer'}</h2><p><strong>${escapeHtml(row.customer_name)}</strong></p><p>${escapeHtml(row.customer_phone)}</p><p>${escapeHtml(row.customer_email || '')}</p>${row.notes ? `<p>${escapeHtml(row.notes)}</p>` : ''}</div>
            <div class="box"><h2>${isBn ? 'প্যাকেজ' : 'Package'}</h2><p>${escapeHtml(row.package_name || 'Custom Umrah Package')}</p><p>${escapeHtml(row.duration_days)} ${isBn ? 'দিন' : 'days'} • ${escapeHtml(snapshot.travelers || row.travelers)} ${isBn ? 'জন যাত্রী' : 'travelers'}</p><p>${isBn ? 'মক্কা হোটেল' : 'Makkah hotel'}: ${escapeHtml(row.makkah_hotel)}</p><p>${isBn ? 'মদিনা হোটেল' : 'Madinah hotel'}: ${escapeHtml(row.madinah_hotel)}</p><p>${isBn ? 'যাতায়াত' : 'Transport'}: ${escapeHtml(row.transport_type)}</p></div>
          </section>
          <h2>${isBn ? 'নির্বাচিত ধাপ ও মূল্য হিসাব' : 'Selected Steps & Pricing Calculation'}</h2>
          <table><thead><tr><th>${isBn ? 'ধাপ' : 'Step'}</th><th>${isBn ? 'নির্বাচিত অপশন' : 'Selected option'}</th><th>${isBn ? 'হিসাব' : 'Calculation'}</th><th class="amount">${isBn ? 'মোট' : 'Total'}</th></tr></thead><tbody>${rowsHtml}</tbody></table>
          <section class="totals">
            <div class="total-row"><span>${isBn ? 'জনপ্রতি মোট' : 'Per-person subtotal'}</span><strong>${escapeHtml(formatBDT(pricing.perPersonSubtotal ?? row.price_per_person))}</strong></div>
            <div class="total-row"><span>${isBn ? 'এককালীন চার্জ' : 'One-time charges'}</span><strong>${escapeHtml(formatBDT(pricing.fixedCharges ?? Math.max(0, Number(row.total_package_cost || 0) - Number(row.price_per_person || 0) * Number(row.travelers || 1))))}</strong></div>
            <div class="total-row"><span>${isBn ? 'যাত্রী সংখ্যা' : 'Travelers'}</span><strong>${escapeHtml(snapshot.travelers || row.travelers)}</strong></div>
            <div class="total-row grand"><span>${isBn ? 'সর্বমোট' : 'Grand total'}</span><strong>${escapeHtml(formatBDT(pricing.total ?? row.total_package_cost))}</strong></div>
          </section>
          <footer>${isBn ? 'এই ইনভয়েসটি নির্বাচিত ওমরাহ প্যাকেজ ও সংরক্ষিত মূল্য হিসাবের সারসংক্ষেপ।' : 'This invoice summarizes the selected Umrah package and saved pricing calculation.'}</footer>
        </main>
      </body></html>`;

    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    let printStarted = false;
    const startPrint = () => {
      if (printStarted || popup.closed) return;
      printStarted = true;
      popup.print();
    };
    const logo = popup.document.querySelector('.brand-logo');
    if (logo && !logo.complete) logo.addEventListener('load', startPrint, { once: true });
    window.setTimeout(startPrint, 1600);
  };

  return (
    <div className="admin-inq-wrap">
      <div className="admin-inq-header">
        <h2>{isBn ? 'ফ্লাইট ও ওমরাহ বুকিং' : 'Flight & Umrah Bookings'}</h2>
        {initialTab === 'umrah' && (
          <button
            type="button"
            className="inq-create-order-btn"
            onClick={() => setShowCustomOrder((visible) => !visible)}
          >
            <span aria-hidden="true">＋</span>{isBn ? 'কাস্টম অর্ডার তৈরি' : 'Build Custom Order'}
          </button>
        )}
        <div className="admin-inq-tabs" role="group" aria-label={isBn ? 'বুকিং ফিল্টার' : 'Booking filters'}>
          <button
            type="button"
            className={activeTab === 'all' ? 'active' : ''}
            onClick={() => setActiveTab('all')}
            aria-pressed={activeTab === 'all'}
          >
            <span>{isBn ? 'সব বুকিং' : 'All bookings'}</span>
            <b>{flights.length + umrah.length}</b>
          </button>
          <button
            type="button"
            className={activeTab === 'flights' ? 'active' : ''}
            onClick={() => setActiveTab('flights')}
            aria-pressed={activeTab === 'flights'}
          >
            <span>{isBn ? 'ফ্লাইট' : 'Flights'}</span>
            <b>{flights.length}</b>
          </button>
          <button
            type="button"
            className={activeTab === 'umrah' ? 'active' : ''}
            onClick={() => setActiveTab('umrah')}
            aria-pressed={activeTab === 'umrah'}
          >
            <span>{isBn ? 'ওমরাহ' : 'Umrah'}</span>
            <b>{umrah.length}</b>
          </button>
        </div>
      </div>

      {showCustomOrder && (
        <AdminUmrahOrderForm
          builderSteps={builderSteps}
          lang={lang}
          onCancel={() => setShowCustomOrder(false)}
          onCreated={async () => {
            setShowCustomOrder(false);
            await loadInquiries();
          }}
        />
      )}

      {loading ? (
        <p>{isBn ? 'বুকিংয়ের তথ্য লোড হচ্ছে...' : 'Loading bookings...'}</p>
      ) : error ? (
        <p className="inq-error" role="alert">{error}</p>
      ) : (
        <>
          {(activeTab === 'all' || activeTab === 'flights') && (
            <div className="inq-block">
              <div className="inq-section-heading">
                <span className="inq-section-icon" aria-hidden="true">✈</span>
                <div>
                  <h3>{isBn ? 'ফ্লাইট বুকিংয়ের তথ্য' : 'Flight Booking Records'}</h3>
                  <p>{isBn ? 'যাত্রী ও ফ্লাইটের অনুরোধ' : 'Traveler and flight requests'}</p>
                </div>
                <span className="inq-section-count">{flights.length}</span>
              </div>
              <div className="inq-table-scroll inq-flight-table">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Route & Dates</th>
                      <th>Flight & Class</th>
                      <th>Cost</th>
                      <th>Mail</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map((row) => (
                      <tr key={row.id}>
                        <td>{row.reference_code}</td>
                        <td>
                          <strong>{row.customer_name}</strong>
                          <div>{row.customer_phone}</div>
                          <div>{row.customer_email}</div>
                        </td>
                        <td>
                          {row.from_route} → {row.to_route}
                          <div>
                            {row.depart_date}
                            {row.return_date && row.return_date !== 'N/A'
                              ? ` ↔ ${row.return_date}`
                              : ''}
                          </div>
                        </td>
                        <td>
                          {row.airline}
                          <div>
                            {row.cabin_class} • {row.travelers} pax
                          </div>
                        </td>
                        <td>
                          <strong>{formatBDT(row.total_flight_cost)}</strong>
                        </td>
                        <td>{row.email_sent ? 'Sent ✓' : 'Pending'}</td>
                        <td>
                          <select
                            value={row.status || 'new'}
                            onChange={(e) =>
                              handleStatusChange('flight', row.id, e.target.value)
                            }
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {flights.length === 0 && (
                      <tr><td colSpan={7}>{isBn ? 'কোনো ফ্লাইট বুকিং পাওয়া যায়নি।' : 'No flight bookings found.'}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="inq-mobile-cards">
                {flights.map((row) => (
                  <article className="inq-mobile-card" key={`mobile-flight-${row.id}`}>
                    <div className="inq-mobile-card-top"><span>{row.reference_code}</span><strong>{formatBDT(row.total_flight_cost)}</strong></div>
                    <h4>{row.customer_name}</h4>
                    <p>{row.customer_phone}{row.customer_email ? ` • ${row.customer_email}` : ''}</p>
                    <div className="inq-mobile-card-info"><span>{row.from_route} → {row.to_route}</span><span>{row.depart_date}{row.return_date && row.return_date !== 'N/A' ? ` ↔ ${row.return_date}` : ''}</span><span>{row.airline} • {row.cabin_class} • {row.travelers} pax</span></div>
                    <div className="inq-mobile-card-actions"><span>{row.email_sent ? 'Sent ✓' : 'Pending'}</span><select aria-label={isBn ? 'ফ্লাইট বুকিংয়ের অবস্থা' : 'Flight booking status'} value={row.status || 'new'} onChange={(e) => handleStatusChange('flight', row.id, e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option></select></div>
                  </article>
                ))}
                {flights.length === 0 && <p className="inq-mobile-empty">{isBn ? 'কোনো ফ্লাইট বুকিং পাওয়া যায়নি।' : 'No flight bookings found.'}</p>}
              </div>
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'umrah') && (
            <div className="inq-block">
              <div className="inq-section-heading">
                <span className="inq-section-icon inq-umrah-icon" aria-hidden="true">☾</span>
                <div>
                  <h3>{isBn ? 'ওমরাহ প্যাকেজ বুকিংয়ের তথ্য' : 'Umrah Package Bookings'}</h3>
                  <p>{isBn ? 'নির্বাচিত প্যাকেজ ও মূল্য হিসাব' : 'Selected packages and price breakdowns'}</p>
                </div>
                <span className="inq-section-count">{umrah.length}</span>
              </div>
              <div className="inq-table-scroll inq-umrah-table">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Package & Duration</th>
                      <th>Hotels & Transport</th>
                      <th>{isBn ? 'নির্বাচিত ধাপ ও হিসাব' : 'Selected Steps & Calculation'}</th>
                      <th>Total Cost</th>
                      <th>{isBn ? 'ইনভয়েস' : 'Invoice'}</th>
                      <th>Mail</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {umrah.map((row) => (
                      <tr key={row.id}>
                        <td>{row.reference_code}</td>
                        <td>
                          <strong>{row.customer_name}</strong>
                          <div>{row.customer_phone}</div>
                          <div>{row.customer_email}</div>
                        </td>
                        <td>
                          <strong>{row.package_name}</strong>
                          <div>
                            {row.duration_days} Days • {row.travelers} pax
                          </div>
                        </td>
                        <td>
                          <div>Makkah: {row.makkah_hotel}</div>
                          <div>Madinah: {row.madinah_hotel}</div>
                          <div>{row.transport_type}</div>
                        </td>
                        <td>
                          {Array.isArray(row.selected_data?.items) && row.selected_data.items.length > 0 ? (
                            <details className="inq-selected-details">
                              <summary>
                                {isBn
                                  ? `${row.selected_data.items.length}টি নির্বাচিত ধাপ`
                                  : `${row.selected_data.items.length} selected steps`}
                              </summary>
                              <ul>
                                {row.selected_data.items.map((item) => (
                                  <li key={item.id}>
                                    <strong>{item.stepTitle}</strong>
                                    <div>{item.optionLabel}</div>
                                    <small>{formatItemCalculation(item)}</small>
                                    <b>{formatBDT(item.lineTotal)}</b>
                                  </li>
                                ))}
                              </ul>
                              <div className="inq-selected-totals">
                                <div>{isBn ? 'জনপ্রতি মোট' : 'Per-person subtotal'} <strong>{formatBDT(row.selected_data.pricing?.perPersonSubtotal)}</strong></div>
                                <div>{isBn ? 'এককালীন চার্জ' : 'Fixed charges'} <strong>{formatBDT(row.selected_data.pricing?.fixedCharges)}</strong></div>
                                <div>{isBn ? 'সর্বমোট' : 'Grand total'} <strong>{formatBDT(row.selected_data.pricing?.total)}</strong></div>
                              </div>
                            </details>
                          ) : (
                            <span className="inq-no-details">
                              {isBn ? 'বিস্তারিত নেই' : 'No itemized details'}
                            </span>
                          )}
                        </td>
                        <td>
                          <strong>{formatBDT(row.total_package_cost)}</strong>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="inq-invoice-btn"
                            onClick={() => downloadInvoicePdf(row)}
                          >
                            {isBn ? 'PDF ডাউনলোড' : 'Download PDF'}
                          </button>
                        </td>
                        <td>{row.email_sent ? 'Sent ✓' : 'Pending'}</td>
                        <td>
                          <select
                            value={row.status || 'new'}
                            onChange={(e) =>
                              handleStatusChange('umrah', row.id, e.target.value)
                            }
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {umrah.length === 0 && (
                      <tr><td colSpan={9}>{isBn ? 'কোনো ওমরাহ বুকিং পাওয়া যায়নি।' : 'No Umrah bookings found.'}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="inq-mobile-cards">
                {umrah.map((row) => (
                  <article className="inq-mobile-card" key={`mobile-umrah-${row.id}`}>
                    <div className="inq-mobile-card-top"><span>{row.reference_code}</span><strong>{formatBDT(row.total_package_cost)}</strong></div>
                    <h4>{row.customer_name}</h4>
                    <p>{row.customer_phone}{row.customer_email ? ` • ${row.customer_email}` : ''}</p>
                    <div className="inq-mobile-card-info"><strong>{row.package_name}</strong><span>{row.duration_days} {isBn ? 'দিন' : 'days'} • {row.travelers} {isBn ? 'জন' : 'travelers'}</span><span>{isBn ? 'মক্কা' : 'Makkah'}: {row.makkah_hotel}</span><span>{isBn ? 'মদিনা' : 'Madinah'}: {row.madinah_hotel}</span><span>{row.transport_type}</span></div>
                    {Array.isArray(row.selected_data?.items) && row.selected_data.items.length > 0 && <details className="inq-mobile-selected"><summary>{isBn ? `${row.selected_data.items.length}টি নির্বাচিত ধাপ ও হিসাব` : `${row.selected_data.items.length} selected steps & calculations`}</summary><ul>{row.selected_data.items.map((item) => <li key={item.id}><strong>{item.stepTitle}</strong><span>{item.optionLabel}</span><small>{formatItemCalculation(item)}</small><b>{formatBDT(item.lineTotal)}</b></li>)}</ul><div className="inq-selected-totals"><div>{isBn ? 'জনপ্রতি' : 'Per person'} <strong>{formatBDT(row.selected_data.pricing?.perPersonSubtotal)}</strong></div><div>{isBn ? 'এককালীন' : 'Fixed'} <strong>{formatBDT(row.selected_data.pricing?.fixedCharges)}</strong></div></div></details>}
                    <div className="inq-mobile-card-actions"><span>{row.email_sent ? 'Sent ✓' : 'Pending'}</span><select aria-label={isBn ? 'ওমরাহ বুকিংয়ের অবস্থা' : 'Umrah booking status'} value={row.status || 'new'} onChange={(e) => handleStatusChange('umrah', row.id, e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option></select></div>
                    <button type="button" className="inq-mobile-invoice" onClick={() => downloadInvoicePdf(row)}>{isBn ? 'PDF ইনভয়েস ডাউনলোড' : 'Download PDF Invoice'}</button>
                  </article>
                ))}
                {umrah.length === 0 && <p className="inq-mobile-empty">{isBn ? 'কোনো ওমরাহ বুকিং পাওয়া যায়নি।' : 'No Umrah bookings found.'}</p>}
              </div>
            </div>
          )}
        </>
      )}

      <style jsx>{`
        .admin-inq-wrap {
          padding: clamp(16px, 3vw, 30px);
          background: linear-gradient(145deg, #ffffff 0%, #f8fbff 100%);
          border: 1px solid #dbe5f2;
          border-radius: 20px;
          box-shadow: 0 18px 45px rgba(15, 35, 75, 0.08);
        }
        .admin-inq-header h2 {
          margin: 0;
          color: #0f1f46;
          font-size: clamp(1.35rem, 2.8vw, 1.85rem);
          letter-spacing: -0.035em;
        }
        .inq-create-order-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 15px;
          border: 1px solid #1d5ce6;
          border-radius: 11px;
          background: linear-gradient(135deg, #1d5ce6, #0d83bd);
          color: #fff;
          box-shadow: 0 7px 16px rgba(29, 92, 230, 0.2);
          font-weight: 800;
          cursor: pointer;
        }
        .inq-create-order-btn span { font-size: 1.25rem; line-height: 1; }
        .inq-create-order-btn:hover { filter: brightness(1.06); transform: translateY(-1px); }
        .inq-error {
          padding: 12px 14px;
          border: 1px solid #fca5a5;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
        }
        .inq-selected-details {
          min-width: 220px;
          max-width: 360px;
        }
        .inq-selected-details summary {
          color: #1d5ce6;
          font-weight: 700;
          cursor: pointer;
        }
        .inq-selected-details ul {
          max-height: 260px;
          overflow: auto;
          padding-left: 18px;
          margin: 8px 0;
        }
        .inq-selected-details li {
          padding: 7px 0;
          border-bottom: 1px solid #e2e8f0;
        }
        .inq-selected-details small {
          display: block;
          color: #0369a1;
          margin: 3px 0;
        }
        .inq-selected-details li b {
          display: block;
          color: #1d5ce6;
        }
        .inq-selected-totals > div {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 3px 0;
        }
        .inq-no-details {
          color: #64748b;
          font-size: 0.8rem;
        }
        .inq-invoice-btn {
          padding: 7px 10px;
          border: 0;
          border-radius: 7px;
          background: #1d5ce6;
          color: #fff;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
        }
        .admin-inq-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }
        .admin-inq-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          padding: 6px;
          border: 1px solid #e5ebf5;
          border-radius: 14px;
          background: #f1f5fb;
        }
        .admin-inq-tabs button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 9px 13px;
          border: 1px solid transparent;
          border-radius: 10px;
          background: transparent;
          color: #53627b;
          font-weight: 700;
          cursor: pointer;
          transition: background 160ms ease, color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
        }
        .admin-inq-tabs button:hover {
          color: #1d5ce6;
          background: #ffffff;
          transform: translateY(-1px);
        }
        .admin-inq-tabs button b,
        .inq-section-count {
          display: inline-grid;
          min-width: 26px;
          height: 26px;
          padding: 0 7px;
          place-items: center;
          border-radius: 999px;
          background: #e8eef8;
          color: #425573;
          font-size: 0.8rem;
        }
        .admin-inq-tabs button.active {
          background: #ffffff;
          color: #1749bd;
          border-color: #dbe6ff;
          box-shadow: 0 4px 12px rgba(29, 92, 230, 0.12);
        }
        .admin-inq-tabs button.active b {
          background: #1d5ce6;
          color: white;
        }
        .inq-block {
          margin: 22px 0 26px;
          padding: clamp(15px, 2.4vw, 24px);
          overflow: hidden;
          container-type: inline-size;
          container-name: inquiry-list;
          border: 1px solid #e3eaf4;
          border-radius: 16px;
          background: #ffffff;
          box-shadow: 0 8px 24px rgba(15, 35, 75, 0.045);
        }
        .inq-section-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 17px;
        }
        .inq-section-icon {
          display: grid;
          width: 42px;
          height: 42px;
          flex: 0 0 auto;
          place-items: center;
          border-radius: 13px;
          background: #eaf1ff;
          color: #1d5ce6;
          font-size: 1.2rem;
        }
        .inq-umrah-icon {
          background: #e8f8f2;
          color: #07835f;
        }
        .inq-section-heading h3 {
          margin: 0;
          color: #122044;
          font-size: 1.12rem;
          line-height: 1.35;
        }
        .inq-section-heading p {
          margin: 3px 0 0;
          color: #71809a;
          font-size: 0.82rem;
        }
        .inq-section-count {
          margin-left: auto;
          background: #edf3ff;
          color: #1749bd;
          font-size: 0.9rem;
          font-weight: 800;
        }
        .inq-table-scroll {
          min-width: 0;
          overflow-x: auto;
          border: 1px solid #e2eaf5;
          border-radius: 12px;
          scrollbar-color: #a9bbd7 #f1f5fa;
          scrollbar-width: thin;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.84rem;
        }
        .inq-flight-table table {
          min-width: 880px;
        }
        .inq-umrah-table table {
          min-width: 1320px;
        }
        .inq-mobile-cards { display: none; }
        th,
        td {
          padding: 10px 12px;
          border-bottom: 1px solid #e8edf5;
          text-align: left;
          vertical-align: top;
          line-height: 1.55;
        }
        th {
          position: sticky;
          top: 0;
          background: #f2f6fc;
          color: #52627b;
          font-weight: 700;
          white-space: nowrap;
        }
        tbody tr:last-child td {
          border-bottom: 0;
        }
        tbody tr:nth-child(even) {
          background: #fbfcfe;
        }
        tbody tr:hover {
          background: #f4f8ff;
        }
        .inq-mobile-card { padding:15px; border:1px solid #e0e8f3; border-radius:14px; background:#fff; box-shadow:0 6px 18px rgba(15,35,75,.045); }
        .inq-mobile-card-top { display:flex; justify-content:space-between; align-items:flex-start; gap:10px; padding-bottom:10px; border-bottom:1px solid #edf1f7; color:#596983; font-size:.78rem; overflow-wrap:anywhere; }
        .inq-mobile-card-top strong { color:#1d5ce6; font-size:1rem; white-space:nowrap; }
        .inq-mobile-card h4 { margin:12px 0 3px; color:#122044; font-size:1rem; }
        .inq-mobile-card > p { margin:0; color:#64748b; font-size:.84rem; overflow-wrap:anywhere; }
        .inq-mobile-card-info { display:grid; gap:5px; margin-top:12px; color:#394a66; font-size:.86rem; overflow-wrap:anywhere; }
        .inq-mobile-card-actions { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:14px; padding-top:12px; border-top:1px solid #edf1f7; color:#64748b; font-size:.8rem; }
        .inq-mobile-card-actions select { max-width:160px; padding:8px 28px 8px 10px; border:1px solid #d5dfed; border-radius:9px; background:#fff; color:#233553; }
        .inq-mobile-selected { margin-top:13px; padding:10px; border-radius:10px; background:#f6f9ff; }
        .inq-mobile-selected summary { color:#1d5ce6; font-size:.85rem; font-weight:800; cursor:pointer; }
        .inq-mobile-selected ul { display:grid; gap:9px; max-height:300px; overflow:auto; margin:10px 0; padding:0; list-style:none; }
        .inq-mobile-selected li { display:grid; gap:3px; padding-bottom:8px; border-bottom:1px solid #e3eaf4; font-size:.83rem; }
        .inq-mobile-selected li span { color:#52627b; }
        .inq-mobile-selected li small { color:#0876a8; }
        .inq-mobile-selected li b { color:#1d5ce6; }
        .inq-mobile-invoice { width:100%; margin-top:12px; padding:10px 12px; border:0; border-radius:9px; background:linear-gradient(135deg,#1d5ce6,#0d83bd); color:#fff; font-weight:800; cursor:pointer; }
        .inq-mobile-empty { padding:14px; color:#687995; text-align:center; }
        @media (max-width: 760px) {
          .inq-table-scroll { display:none; }
          .inq-mobile-cards { display:grid; gap:12px; }
        }
        @container inquiry-list (max-width: 1320px) {
          .inq-table-scroll { display:none; }
          .inq-mobile-cards { display:grid; gap:12px; }
        }
        @media (max-width: 640px) {
          .admin-inq-header {
            align-items: flex-start;
          }
          .admin-inq-tabs {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .admin-inq-tabs button {
            gap: 5px;
            padding: 8px 6px;
            font-size: 0.82rem;
          }
          .admin-inq-tabs button b {
            min-width: 22px;
            height: 22px;
          }
          .inq-block {
            margin-right: -2px;
            margin-left: -2px;
          }
        }
      `}</style>
    </div>
  );
}
