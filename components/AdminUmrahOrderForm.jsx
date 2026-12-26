'use client';

import { useMemo, useState } from 'react';

const ONE_TIME_KEYS = new Set(['hotel', 'makkahHotel', 'madinahHotel', 'room', 'ziyarah', 'guide']);
const ONE_TIME_IDS = new Set(['step-hotel', 'step-makkah', 'step-madinah', 'step-room', 'step-ziyarah', 'step-guide']);
const PER_TRAVELER_KEYS = new Set(['transport']);
const PER_TRAVELER_IDS = new Set(['step-transport']);
const DURATION_KEYS = new Set(['hotel', 'makkahHotel', 'madinahHotel']);
const DURATION_IDS = new Set(['step-hotel', 'step-makkah', 'step-madinah']);

function extractDays(step, selectedId) {
  const option = step?.options?.find((item) => item.id === selectedId);
  const configuredDays = Number(option?.days);
  if (Number.isFinite(configuredDays) && configuredDays > 0) return Math.min(365, Math.floor(configuredDays));
  const digits = `${option?.labelEn || ''} ${option?.labelBn || ''}`
    .replace(/[০-৯]/g, (digit) => '০১২৩৪৫৬৭৮৯'.indexOf(digit));
  const fromLabel = Number(digits.match(/\d{1,3}/)?.[0]);
  if (fromLabel > 0) return Math.min(365, fromLabel);
  const fromId = String(option?.id || '').match(/(?:^|[-_])(\d{1,3})d(?:ays?)?(?:$|[-_])/i);
  return fromId ? Math.min(365, Number(fromId[1])) : 7;
}

function stepTitle(step, index, lang) {
  const title = lang === 'bn' ? step.titleBn : step.titleEn;
  return `${index + 1}. ${String(title || '').replace(/^\s*[0-9০-৯]+[.)।]?\s*/, '')}`;
}

export default function AdminUmrahOrderForm({ builderSteps = [], lang = 'en', onCreated, onCancel }) {
  const isBn = lang === 'bn';
  const [contact, setContact] = useState({ name: '', phone: '', email: '', notes: '' });
  const [selections, setSelections] = useState({});
  const [travelers, setTravelers] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const durationStepIndex = builderSteps.findIndex((step) => step.key === 'duration' || step.id === 'step-duration');
  const durationStep = builderSteps[durationStepIndex];
  const durationDays = extractDays(durationStep, selections[durationStep?.key]);

  const items = useMemo(() => builderSteps.flatMap((step, index) => {
    const chosen = selections[step.key];
    const selectionsForStep = Array.isArray(step.selectionGroups)
      ? step.selectionGroups.flatMap((group) => {
          const option = (step.options || []).find((item) => item.id === chosen?.[group.key] && item.groupKey === group.key);
          return option ? [{ option, groupTitle: lang === 'bn' ? group.titleBn : group.titleEn, groupKey: group.key }] : [];
        })
      : [(step.options || []).find((option) => option.id === chosen)].filter(Boolean).map((option) => ({ option }));

    return selectionsForStep.map(({ option, groupTitle, groupKey }) => {
      const identity = `${step.key || ''} ${step.id || ''} ${step.titleBn || ''} ${step.titleEn || ''}`;
      const perTraveler = Boolean(step.multiplyByTravelers) || /bullet[\s-]*train|বুলেট\s*ট্রেন|haramain/i.test(identity) || PER_TRAVELER_KEYS.has(step.key) || PER_TRAVELER_IDS.has(step.id);
      const isOneTime = !perTraveler && (step.isOneTime === undefined ? ONE_TIME_KEYS.has(step.key) || ONE_TIME_IDS.has(step.id) : Boolean(step.isOneTime));
      const durationMultiplier = step.multiplyByDuration || DURATION_KEYS.has(step.key) || DURATION_IDS.has(step.id) ? durationDays : 1;
      const unitPrice = Math.max(0, Number(option.price) || 0);
      const amountPerPerson = unitPrice * durationMultiplier;
      return {
        id: groupKey ? `${step.id}-${groupKey}` : step.id,
        stepKey: step.key,
        stepIndex: index,
        stepTitle: `${stepTitle(step, index, lang)}${groupTitle ? ` • ${groupTitle}` : ''}`,
        optionLabel: lang === 'bn' ? option.labelBn : option.labelEn,
        unitPrice,
        durationMultiplier,
        amountPerPerson,
        isOneTime,
        quantity: isOneTime ? 1 : travelers,
        lineTotal: amountPerPerson * (isOneTime ? 1 : travelers),
        groupKey,
      };
    });
  }), [builderSteps, selections, lang, durationDays, travelers]);

  const pricing = useMemo(() => {
    const perPersonSubtotal = items.filter((item) => !item.isOneTime).reduce((sum, item) => sum + item.amountPerPerson, 0);
    const fixedCharges = items.filter((item) => item.isOneTime).reduce((sum, item) => sum + item.amountPerPerson, 0);
    return { perPersonSubtotal, fixedCharges, total: perPersonSubtotal * travelers + fixedCharges };
  }, [items, travelers]);

  const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;
  const setOption = (step, optionId, groupKey) => {
    setSelections((current) => ({
      ...current,
      [step.key]: groupKey
        ? { ...(typeof current[step.key] === 'object' ? current[step.key] : {}), [groupKey]: optionId }
        : optionId,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const selected = builderSteps.flatMap((step, index) => {
        const stepItems = items.filter((item) => item.stepIndex === index);
        return stepItems.map(({ groupKey, ...item }) => item);
      });
      const getOptionByKey = (key) => items.find((item) => item.stepKey === key)?.optionLabel || 'Custom Selection';
      const response = await fetch('/backend/admin/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_umrah',
          contact,
          umrahData: {
            packageName: `Custom ${durationDays}-Day Umrah Package`,
            durationDays,
            travelers,
            makkahHotel: getOptionByKey('hotel'),
            madinahHotel: getOptionByKey('hotel'),
            transportType: getOptionByKey('transport'),
            visaIncluded: items.some((item) => item.stepKey === 'visa'),
            pricing,
            selectedItems: selected,
          },
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Unable to save this order.');
      await onCreated?.();
    } catch (submitError) {
      setError(submitError.message || (isBn ? 'অর্ডার সংরক্ষণ করা যায়নি।' : 'Unable to save order.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="admin-custom-order" onSubmit={handleSubmit}>
      <div className="admin-custom-order-head">
        <div><span>🕋</span><div><h3>{isBn ? 'কাস্টম ওমরাহ অর্ডার তৈরি করুন' : 'Build a Custom Umrah Order'}</h3><p>{isBn ? 'গ্রাহকের তথ্য দিন, ধাপ নির্বাচন করুন এবং invoice তৈরি করুন।' : 'Add the customer, choose package steps, then create an invoice.'}</p></div></div>
        <button type="button" className="admin-order-cancel" onClick={onCancel}>{isBn ? 'বন্ধ করুন' : 'Close'}</button>
      </div>

      <div className="admin-order-grid">
        <label>{isBn ? 'গ্রাহকের নাম *' : 'Customer name *'}<input required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></label>
        <label>{isBn ? 'ফোন নম্বর *' : 'Phone number *'}<input required value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></label>
        <label>{isBn ? 'ইমেইল' : 'Email'}<input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></label>
        <label>{isBn ? 'যাত্রীর সংখ্যা' : 'Travelers'}<input type="number" min="1" max="500" value={travelers} onChange={(e) => setTravelers(Math.max(1, Number(e.target.value) || 1))} /></label>
      </div>

      <div className="admin-order-steps">
        {builderSteps.map((step, index) => (
          <fieldset key={step.id || step.key}>
            <legend>{stepTitle(step, index, lang)}</legend>
            {Array.isArray(step.selectionGroups) ? step.selectionGroups.map((group) => (
              <label key={group.key}>{lang === 'bn' ? group.titleBn : group.titleEn}
                <select value={selections[step.key]?.[group.key] || ''} onChange={(e) => setOption(step, e.target.value, group.key)}>
                  <option value="">{isBn ? 'নির্বাচন করুন' : 'Choose an option'}</option>
                  {(step.options || []).filter((option) => option.groupKey === group.key).map((option) => <option key={option.id} value={option.id}>{lang === 'bn' ? option.labelBn : option.labelEn} — {formatBDT(option.price)}</option>)}
                </select>
              </label>
            )) : (
              <label className="admin-order-single-select"><span>{isBn ? 'নির্বাচিত অপশন' : 'Selected option'}</span>
                <select value={selections[step.key] || ''} onChange={(e) => setOption(step, e.target.value)}>
                  <option value="">{isBn ? 'নির্বাচন করুন' : 'Choose an option'}</option>
                  {(step.options || []).map((option) => <option key={option.id} value={option.id}>{lang === 'bn' ? option.labelBn : option.labelEn} — {formatBDT(option.price)}</option>)}
                </select>
              </label>
            )}
          </fieldset>
        ))}
      </div>

      <label className="admin-order-notes">{isBn ? 'নোট' : 'Notes'}<textarea rows="2" value={contact.notes} onChange={(e) => setContact({ ...contact, notes: e.target.value })} /></label>

      <div className="admin-order-preview">
        <div><span>{isBn ? 'নির্বাচিত ধাপ' : 'Selected steps'}</span><strong>{items.length}</strong></div>
        {items.length > 0 && <ul>{items.map((item) => <li key={item.id}><span>{item.stepTitle}: {item.optionLabel}<small>{item.isOneTime ? `${formatBDT(item.unitPrice)}${item.durationMultiplier > 1 ? ` × ${item.durationMultiplier} ${isBn ? 'দিন' : 'days'}` : ''} = ${formatBDT(item.lineTotal)}` : `${formatBDT(item.unitPrice)}${item.durationMultiplier > 1 ? ` × ${item.durationMultiplier} ${isBn ? 'দিন' : 'days'}` : ''} × ${travelers} = ${formatBDT(item.lineTotal)}`}</small></span><b>{formatBDT(item.lineTotal)}</b></li>)}</ul>}
        <div><span>{isBn ? 'জনপ্রতি মোট' : 'Per-person subtotal'}</span><strong>{formatBDT(pricing.perPersonSubtotal)}</strong></div>
        <div><span>{isBn ? 'এককালীন চার্জ' : 'Fixed charges'}</span><strong>{formatBDT(pricing.fixedCharges)}</strong></div>
        <div className="admin-order-grand"><span>{isBn ? 'সর্বমোট' : 'Grand total'}</span><strong>{formatBDT(pricing.total)}</strong></div>
      </div>

      {error && <p className="admin-order-error" role="alert">{error}</p>}
      <div className="admin-order-actions"><button type="button" className="admin-order-cancel" onClick={onCancel}>{isBn ? 'বাতিল' : 'Cancel'}</button><button type="submit" disabled={submitting || items.length === 0}>{submitting ? (isBn ? 'সংরক্ষণ হচ্ছে…' : 'Saving…') : (isBn ? 'অর্ডার সংরক্ষণ ও ইনভয়েস তৈরি' : 'Save Order & Create Invoice')}</button></div>

      <style jsx>{`
        .admin-custom-order { margin: 0 0 22px; padding: clamp(16px, 2.6vw, 26px); border: 1px solid #cfddf2; border-radius: 18px; background: linear-gradient(135deg,#f5f9ff,#fff 65%,#f2fbf8); box-shadow: 0 12px 30px rgba(18,48,100,.08); }
        .admin-custom-order-head, .admin-custom-order-head > div, .admin-order-actions { display:flex; align-items:center; justify-content:space-between; gap:14px; }
        .admin-custom-order-head > div { justify-content:flex-start; }
        .admin-custom-order-head > div > span { display:grid; width:46px; height:46px; place-items:center; border-radius:14px; background:#e5efff; font-size:1.35rem; }
        .admin-custom-order h3 { margin:0; color:#10234c; font-size:1.15rem; }
        .admin-custom-order-head p { margin:4px 0 0; color:#687995; font-size:.87rem; }
        .admin-order-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin:20px 0; }
        .admin-custom-order label { display:grid; gap:6px; color:#34445f; font-size:.86rem; font-weight:700; }
        .admin-custom-order input, .admin-custom-order select, .admin-custom-order textarea { width:100%; min-width:0; padding:10px 11px; border:1px solid #d4deed; border-radius:9px; background:#fff; color:#16223a; font:inherit; }
        .admin-order-steps { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
        .admin-order-steps fieldset { min-width:0; margin:0; padding:12px; border:1px solid #e0e8f3; border-radius:12px; background:rgba(255,255,255,.85); }
        .admin-order-steps legend { padding:0 5px; color:#1e3d76; font-weight:800; font-size:.87rem; }
        .admin-order-steps fieldset > label + label { margin-top:10px; }
        .admin-order-single-select { grid-template-columns:110px minmax(0,1fr); align-items:center; }
        .admin-order-notes { margin-top:14px; }
        .admin-order-preview { margin-top:16px; padding:14px; border:1px solid #dce7f5; border-radius:12px; background:#fff; }
        .admin-order-preview > div { display:flex; justify-content:space-between; gap:12px; padding:6px 0; color:#52627b; }
        .admin-order-preview ul { max-height:220px; overflow:auto; margin:6px 0 10px; padding:0; list-style:none; }
        .admin-order-preview li { display:flex; justify-content:space-between; gap:12px; padding:8px 0; border-bottom:1px solid #edf1f7; color:#182846; font-weight:700; }
        .admin-order-preview small { display:block; margin-top:3px; color:#0876a8; font-weight:500; }
        .admin-order-preview strong { color:#1d5ce6; }
        .admin-order-preview .admin-order-grand { margin-top:5px; padding-top:12px; border-top:2px solid #b8cdf5; color:#10234c; font-size:1.07rem; font-weight:800; }
        .admin-order-preview .admin-order-grand strong { font-size:1.25rem; }
        .admin-order-actions { justify-content:flex-end; margin-top:14px; }
        .admin-order-actions button, .admin-order-cancel { padding:10px 15px; border:1px solid #d5dfed; border-radius:9px; background:#fff; color:#41516a; font-weight:800; cursor:pointer; }
        .admin-order-actions button[type=submit] { border-color:#1d5ce6; background:#1d5ce6; color:white; }
        .admin-order-actions button:disabled { opacity:.55; cursor:not-allowed; }
        .admin-order-error { padding:10px 12px; border:1px solid #fecaca; border-radius:9px; background:#fff1f2; color:#b91c1c; }
        @media(max-width:760px) { .admin-order-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media(max-width:540px) { .admin-custom-order-head { align-items:flex-start; } .admin-order-steps { grid-template-columns:1fr; } .admin-order-single-select { grid-template-columns:1fr; } }
      `}</style>
    </form>
  );
}
