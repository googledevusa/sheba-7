'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { useSiteConfig } from '@/lib/SiteConfigContext';

// Steps whose price is a fixed one-time charge (does NOT multiply by traveler count)
const ONE_TIME_STEP_KEYS = new Set([
  'hotel', // 4. Merged Makkah & Madinah Hotel (multiplies by Step 1 days)
  'makkahHotel',
  'madinahHotel',
  'room', // 5. Select Room Sharing
  'ziyarah', // 8. Choose Ziyarah Package
  'guide', // 9. Muallim Guide & Travelers
]);

const ONE_TIME_STEP_IDS = new Set([
  'step-hotel',
  'step-makkah',
  'step-madinah',
  'step-room',
  'step-ziyarah',
  'step-guide',
]);

// Bullet train and Saudi transport options are charged per traveler, even in saved
// configs that still mark them as one-time charges.
const TRAVELER_MULTIPLIED_STEP_KEYS = new Set(['transport']);
const TRAVELER_MULTIPLIED_STEP_IDS = new Set(['step-transport']);

// Steps whose price multiplies by Step 1 trip duration (7, 10, 14 days)
const DURATION_MULTIPLIED_STEP_KEYS = new Set(['hotel', 'makkahHotel', 'madinahHotel']);
const DURATION_MULTIPLIED_STEP_IDS = new Set(['step-hotel', 'step-makkah', 'step-madinah']);

function extractDurationDays(durationStep, selectedDurationId) {
  if (!durationStep || !selectedDurationId) return 1;
  const opt = durationStep.options?.find((o) => o.id === selectedDurationId);
  if (!opt) return 1;

  const configuredDays = Number(opt.days);
  if (Number.isFinite(configuredDays) && configuredDays > 0) {
    return Math.min(365, Math.floor(configuredDays));
  }

  // Prefer visible labels; generated option IDs contain timestamps and must not
  // be interpreted as package durations.
  const normalizedLabels = `${opt.labelEn || ''} ${opt.labelBn || ''}`.replace(
    /[০-৯]/g,
    (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)
  );
  const match = normalizedLabels.match(/(\d{1,3})/);
  if (match) {
    return Math.min(365, Math.max(1, Number(match[1])));
  }

  const idDuration = String(opt.id || '').match(/(?:^|[-_])(\d{1,3})d(?:ays?)?(?:$|[-_])/i);
  return idDuration ? Math.min(365, Math.max(1, Number(idDuration[1]))) : 1;
}

function isStepSelectionComplete(step, selections) {
  const isRequired = step.isRequired !== false;
  if (Array.isArray(step.selectionGroups)) {
    const selectedGroups = selections[step.key] || {};
    if (!isRequired && !hasStepSelection(step, selections)) return true;
    return step.selectionGroups.every(
      (group) =>
        Boolean(selectedGroups[group.key]) &&
        (step.options || []).some(
          (option) =>
            option.groupKey === group.key && option.id === selectedGroups[group.key]
        )
    );
  }
  const selectedOption = selections[step.key];
  if (!isRequired && !selectedOption) return true;
  return (step.options || []).some((option) => option.id === selectedOption);
}

function hasStepSelection(step, selections) {
  const selected = selections[step.key];
  return Array.isArray(step.selectionGroups)
    ? Boolean(selected && Object.values(selected).some(Boolean))
    : Boolean(selected);
}

function getCleanStepTitle(step, lang) {
  const title = lang === 'bn' ? step.titleBn : step.titleEn;
  return String(title || '').replace(/^\s*[0-9০-৯]+[.)।]?\s*/, '');
}

function getOrderedStepTitle(step, lang, index) {
  const order = String(index + 1).replace(/[0-9]/g, (digit) =>
    lang === 'bn' ? '০১২৩৪৫৬৭৮৯'[Number(digit)] : digit
  );
  return `${order}. ${getCleanStepTitle(step, lang)}`;
}

export default function Builder() {
  const { lang } = useLanguage();
  const { config } = useSiteConfig();

  const steps = Array.isArray(config?.builderSteps) ? config.builderSteps : [];
  const totalSteps = steps.length;

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const wizardBoxRef = useRef(null);
  const previousStepIdxRef = useRef(currentStepIdx);
  // Starts completely blank — no pre-selected options
  const [selections, setSelections] = useState({});
  const [travelers, setTravelers] = useState(1);

  // Customer contact details form inside the left box
  const [showContactForm, setShowContactForm] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const safeStepIdx = Math.min(currentStepIdx, Math.max(totalSteps - 1, 0));
  const currentStep = steps[safeStepIdx] || null;
  const isLastStep = safeStepIdx === totalSteps - 1;

  useEffect(() => {
    if (previousStepIdxRef.current === currentStepIdx) return;
    previousStepIdxRef.current = currentStepIdx;
    wizardBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [currentStepIdx]);

  // Step 1 duration days (7, 10, 14 — defaults to 1 until Step 1 is picked)
  const durationStep = useMemo(
    () => steps.find((s) => s.key === 'duration' || s.id === 'step-duration') || steps[0],
    [steps]
  );
  const hasSelectedDuration = Boolean(durationStep && selections[durationStep.key]);
  const durationDays = useMemo(
    () => extractDurationDays(durationStep, durationStep ? selections[durationStep.key] : ''),
    [durationStep, selections]
  );

  const handleSelectOption = (stepKey, optionId, groupKey) => {
    setSelections((prev) => ({
      ...prev,
      [stepKey]: groupKey
        ? {
            ...(prev[stepKey] && typeof prev[stepKey] === 'object' ? prev[stepKey] : {}),
            [groupKey]: optionId,
          }
        : optionId,
    }));
    setBookingSubmitted(false);
    setBookingError('');
  };

  const handleResetBuilder = () => {
    setSelections({});
    setCurrentStepIdx(0);
    setTravelers(1);
    setShowContactForm(false);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setCustomerNotes('');
    setBookingSubmitted(false);
    setBookingError('');
  };

  // Only include steps that have actually been selected (zero blank rows)
  const selectedSummaryItems = useMemo(() => {
    const toSummaryItem = (step, index, chosenOption, groupTitle) => {
      const stepIdentity = `${step.key || ''} ${step.id || ''} ${step.titleBn || ''} ${step.titleEn || ''}`;
      const isBulletTrainStep = /bullet[\s-]*train|বুলেট\s*ট্রেন|haramain/i.test(
        stepIdentity
      );
      const multipliesByTravelers =
        Boolean(step.multiplyByTravelers) ||
        isBulletTrainStep ||
        TRAVELER_MULTIPLIED_STEP_KEYS.has(step.key) ||
        TRAVELER_MULTIPLIED_STEP_IDS.has(step.id);
      const isOneTime = !multipliesByTravelers &&
        (step.isOneTime === undefined
          ? ONE_TIME_STEP_KEYS.has(step.key) || ONE_TIME_STEP_IDS.has(step.id)
          : Boolean(step.isOneTime));

      const multipliesByDays =
        Boolean(step.multiplyByDuration) ||
        DURATION_MULTIPLIED_STEP_KEYS.has(step.key) ||
        DURATION_MULTIPLIED_STEP_IDS.has(step.id);

      const unitPrice = Number(chosenOption.price) || 0;
      const dayMultiplier = multipliesByDays ? durationDays : 1;
      const effectivePrice = unitPrice * dayMultiplier;
      const stepTitle = getOrderedStepTitle(step, lang, index);

      return {
        stepId: groupTitle ? `${step.id}-${chosenOption.groupKey}` : step.id,
        stepKey: step.key,
        stepIndex: index,
        stepTitle: groupTitle ? `${stepTitle} • ${groupTitle}` : stepTitle,
        optionLabel: lang === 'bn' ? chosenOption.labelBn : chosenOption.labelEn,
        unitPrice,
        dayMultiplier,
        multipliesByDays,
        price: effectivePrice,
        isOneTime,
      };
    };

    return steps.flatMap((step, index) => {
      if (Array.isArray(step.selectionGroups)) {
        const selectedGroups = selections[step.key] || {};
        return step.selectionGroups.flatMap((group) => {
          const chosenOption = (step.options || []).find(
            (option) =>
              option.id === selectedGroups[group.key] && option.groupKey === group.key
          );
          if (!chosenOption) return [];
          const groupTitle = lang === 'bn' ? group.titleBn : group.titleEn;
          return [toSummaryItem(step, index, chosenOption, groupTitle)];
        });
      }

      const chosenOptionId = selections[step.key];
      const chosenOption = (step.options || []).find((option) => option.id === chosenOptionId);
      return chosenOption ? [toSummaryItem(step, index, chosenOption)] : [];
    });
  }, [steps, selections, lang, durationDays]);

  // Separate per-person items from fixed one-time items
  const { perPersonTotal, oneTimeTotal, grandTotal } = useMemo(() => {
    let perPersonSum = 0;
    let oneTimeSum = 0;

    for (const item of selectedSummaryItems) {
      if (item.isOneTime) {
        oneTimeSum += item.price;
      } else {
        perPersonSum += item.price;
      }
    }

    return {
      perPersonTotal: perPersonSum,
      oneTimeTotal: oneTimeSum,
      grandTotal: perPersonSum * travelers + oneTimeSum,
    };
  }, [selectedSummaryItems, travelers]);

  const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;

  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) return;
    setBookingError('');
    setBookingSubmitted(false);
    setBookingSubmitting(true);

    const getSelectedOption = (keyPart) =>
      selectedSummaryItems.find((item) =>
        `${item.stepKey} ${item.stepId}`.toLowerCase().includes(keyPart)
      )?.optionLabel || 'Custom Selection';

    try {
      const response = await fetch('/backend/send-umrah-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          contact: {
            name: customerName.trim(),
            phone: customerPhone.trim(),
            email: customerEmail.trim(),
            notes: customerNotes.trim(),
          },
          umrahData: {
            packageName: `Custom ${durationDays}-Day Umrah Package`,
            durationDays,
            travelers,
            makkahHotel: getSelectedOption('makkah'),
            madinahHotel: getSelectedOption('madinah'),
            transportType: getSelectedOption('transport'),
            visaIncluded: selectedSummaryItems.some((item) =>
              `${item.stepKey} ${item.stepId}`.toLowerCase().includes('visa')
            ),
            pricePerPerson: perPersonTotal,
            totalPackageCost: grandTotal,
            pricing: {
              travelers,
              perPersonSubtotal: perPersonTotal,
              fixedCharges: oneTimeTotal,
              total: grandTotal,
            },
            selectedItems: selectedSummaryItems.map((item) => ({
              id: item.stepId,
              stepKey: item.stepKey,
              stepIndex: item.stepIndex,
              stepTitle: item.stepTitle,
              optionLabel: item.optionLabel,
              unitPrice: item.unitPrice,
              durationMultiplier: item.multipliesByDays ? item.dayMultiplier : 1,
              amountPerPerson: item.price,
              isOneTime: item.isOneTime,
            })),
          },
        }),
      });
      const result = await response.json();
      if (
        !response.ok ||
        !result.success ||
        result.saved !== true ||
        result.emailSent !== true
      ) {
        throw new Error(
          result.error ||
            (lang === 'bn'
              ? 'ডেটাবেসে সংরক্ষণ ও ইমেইল পাঠানো—দুটিই নিশ্চিত করা যায়নি।'
              : 'Could not confirm both database storage and email delivery.')
        );
      }
      setBookingSubmitted(true);
    } catch (error) {
      setBookingError(error.message);
    } finally {
      setBookingSubmitting(false);
    }
  };

  if (!currentStep) {
    return null;
  }

  const currentStepComplete = isStepSelectionComplete(currentStep, selections);
  const requiredStepsComplete = steps.every(
    (step) => step.isRequired === false || isStepSelectionComplete(step, selections)
  );
  const shouldRenderContactForm =
    requiredStepsComplete &&
    (showContactForm ||
      (isLastStep &&
        currentStepComplete &&
        (currentStep.isRequired !== false ||
          hasStepSelection(currentStep, selections))));

  const renderOptionCard = (option, group) => {
    const selectedOption = selections[currentStep.key];
    const isSelected = group
      ? selectedOption?.[group.key] === option.id
      : selectedOption === option.id;
    const details = lang === 'bn' ? option.detailsBn : option.detailsEn;

    return (
      <button
        key={option.id}
        type="button"
        className={`wizard-option-card ${isSelected ? 'is-selected' : ''}`}
        onClick={() => handleSelectOption(currentStep.key, option.id, group?.key)}
      >
        <div className="option-radio-dot" aria-hidden="true">
          {isSelected && <span />}
        </div>

        <div className="option-main-info">
          <div className="option-title-row">
            <strong>{lang === 'bn' ? option.labelBn : option.labelEn}</strong>
            {group && <b className="option-price">{formatBDT(option.price)}</b>}
          </div>
          {(option.descBn || option.descEn) && (
            <p className="option-desc">
              {lang === 'bn' ? option.descBn : option.descEn}
            </p>
          )}
          {Array.isArray(details) && details.length > 0 && (
            <ul className="option-details-list">
              {details.map((detail) => <li key={detail}>{detail}</li>)}
            </ul>
          )}
        </div>
      </button>
    );
  };

  return (
    <section id="builder" className="builder-section">
      <div className="container">
        {/* Section Heading */}
        <div className="builder-header">
          <span className="builder-pill">
            {lang === 'bn'
              ? 'কাস্টম ওমরাহ প্যাকেজ বিল্ডার'
              : 'CUSTOM UMRAH PACKAGE BUILDER'}
          </span>
          <h2>
            {lang === 'bn'
              ? 'নিজের মতো করে ওমরাহ প্যাকেজ সাজিয়ে নিন'
              : 'Customize Your Own Umrah Package'}
          </h2>
          <p>
            {lang === 'bn'
              ? 'প্রতিটি ধাপে আপনার পছন্দ নির্বাচন করুন — ডানপাশের সারসংক্ষেপে শুধুমাত্র নির্বাচিত ধাপগুলোর হিসাব দেখাবে'
              : 'Pick your preferences step by step — only your selected steps appear in the live pricing summary'}
          </p>
        </div>

        {/* Stepper Pills */}
        <div className="builder-stepper-strip" role="tablist" aria-label="Builder Steps">
          {steps.map((step, idx) => {
            const isCurrent = idx === safeStepIdx;
            const isCompleted =
              isStepSelectionComplete(step, selections) &&
              (step.isRequired !== false || hasStepSelection(step, selections));
            const canVisit = idx <= safeStepIdx || steps
              .slice(0, idx)
              .every(
                (previousStep) =>
                  previousStep.isRequired === false ||
                  isStepSelectionComplete(previousStep, selections)
              );
            return (
              <button
                key={step.id}
                type="button"
                className={`stepper-chip ${isCurrent ? 'current' : ''} ${
                  isCompleted ? 'completed' : ''
                }`}
                disabled={!canVisit}
                onClick={() => canVisit && setCurrentStepIdx(idx)}
              >
                <span className="stepper-num">{isCompleted ? '✓' : idx + 1}</span>
                <span className="stepper-label">
                  {getCleanStepTitle(step, lang)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Workspace */}
        <div className="builder-grid">
          {/* LEFT: Active Step Card */}
          <div className="builder-wizard-box" ref={wizardBoxRef}>
            <div className="wizard-top-meta">
              <span className="wizard-step-counter">
                {lang === 'bn'
                  ? `ধাপ ${safeStepIdx + 1} / ${totalSteps}`
                  : `Step ${safeStepIdx + 1} of ${totalSteps}`}
              </span>

              {selectedSummaryItems.length > 0 && (
                <button
                  type="button"
                  className="wizard-reset-btn"
                  onClick={handleResetBuilder}
                >
                  {lang === 'bn' ? 'রিসেট করুন' : 'Reset All'}
                </button>
              )}
            </div>

            <div className="wizard-progress-track">
              <div
                className="wizard-progress-fill"
                style={{ width: `${((safeStepIdx + 1) / totalSteps) * 100}%` }}
              />
            </div>

            <h3 className="wizard-step-title">
              {getOrderedStepTitle(currentStep, lang, safeStepIdx)}
            </h3>

            {/* Options List */}
            <div className="wizard-options-list">
              {Array.isArray(currentStep.selectionGroups)
                ? currentStep.selectionGroups.map((group) => (
                    <section className="wizard-option-group" key={group.key}>
                      <h4>{lang === 'bn' ? group.titleBn : group.titleEn}</h4>
                      <div className="wizard-options-list">
                        {(currentStep.options || [])
                          .filter((option) => option.groupKey === group.key)
                          .map((option) => renderOptionCard(option, group))}
                      </div>
                    </section>
                  ))
                : (currentStep.options || []).map((option) => renderOptionCard(option))}
            </div>

            {/* Traveler Counter */}
            {currentStep.isTravelerStep && (
              <div className="wizard-travelers-bar">
                <div>
                  <strong>
                    {lang === 'bn' ? 'মোট যাত্রী সংখ্যা' : 'Number of Pilgrims / Travelers'}
                  </strong>
                  <small>
                    {lang === 'bn'
                      ? 'জনপ্রতি ধাপগুলোর মূল্য যাত্রীসংখ্যা অনুযায়ী গুণ হবে (হোটেল, রুম শেয়ারিং, জিয়ারাহ ও মুয়াল্লিম এককালীন)'
                      : 'Per-person prices multiply by traveler count (Hotel, Room Sharing, Ziyarah & Muallim are fixed one-time charges).'}
                  </small>
                </div>

                <div className="travelers-stepper">
                  <button
                    type="button"
                    onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                    aria-label="Decrease travelers"
                  >
                    −
                  </button>
                  <span>{travelers}</span>
                  <button
                    type="button"
                    onClick={() => setTravelers((t) => t + 1)}
                    aria-label="Increase travelers"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* User Contact Details Form inside Left Box */}
            {shouldRenderContactForm && (
              <form onSubmit={handleConfirmSubmit} className="left-contact-form-box">
                <h4>
                  {lang === 'bn' ? 'যাত্রীর যোগাযোগের তথ্য' : 'Your Contact Details'}
                </h4>
                <p>
                  {lang === 'bn'
                    ? 'আপনার নির্বাচিত প্যাকেজের বিস্তারিত ও বুকিং নিশ্চিত করতে তথ্য দিন।'
                    : 'Enter your contact details so our team can confirm your selected package.'}
                </p>

                <div className="contact-fields-grid">
                  <div className="contact-field">
                    <label htmlFor="builderName">
                      {lang === 'bn' ? 'পূর্ণ নাম *' : 'Full Name *'}
                    </label>
                    <input
                      id="builderName"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={lang === 'bn' ? 'আপনার নাম লিখুন' : 'Enter your full name'}
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="builderPhone">
                      {lang === 'bn' ? 'মোবাইল / হোয়াটসঅ্যাপ নম্বর *' : 'Mobile / WhatsApp *'}
                    </label>
                    <input
                      id="builderPhone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={lang === 'bn' ? '০১৭XXXXXXXX' : '+880 1XXX-XXXXXX'}
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="builderEmail">
                      {lang === 'bn' ? 'ইমেইল ঠিকানা' : 'Email Address'}
                    </label>
                    <input
                      id="builderEmail"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="example@email.com"
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="builderNotes">
                      {lang === 'bn' ? 'বিশেষ অনুরোধ (ঐচ্ছিক)' : 'Special Notes (Optional)'}
                    </label>
                    <input
                      id="builderNotes"
                      type="text"
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      placeholder={
                        lang === 'bn'
                          ? 'যাত্রার সম্ভাব্য তারিখ বা মন্তব্য...'
                          : 'Preferred travel dates or notes...'
                      }
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="left-contact-submit-btn"
                  disabled={bookingSubmitting || bookingSubmitted}
                >
                  {bookingSubmitting
                    ? lang === 'bn'
                      ? 'সংরক্ষণ ও ইমেইল পাঠানো হচ্ছে...'
                      : 'Saving and sending email...'
                    : lang === 'bn'
                    ? 'বুকিং অনুরোধ জমা দিন ✓'
                    : 'Submit Package Request ✓'}
                </button>

                {bookingError && (
                  <div className="alert-error" role="alert">
                    {bookingError}
                  </div>
                )}

                {bookingSubmitted && (
                  <div className="left-contact-success">
                    {lang === 'bn'
                      ? `ধন্যবাদ ${customerName}! আপনার কাস্টম ওমরাহ প্যাকেজ অনুরোধ (${formatBDT(
                          grandTotal
                        )}) গৃহীত হয়েছে। আমরা শীঘ্রই ${customerPhone} নম্বরে যোগাযোগ করব।`
                      : `Thank you ${customerName}! Your custom package request (${formatBDT(
                          grandTotal
                        )}) has been submitted. We will reach out to ${customerPhone} shortly.`}
                  </div>
                )}
              </form>
            )}

            {/* Step Navigation Footer */}
            <div className="wizard-footer-nav">
              <button
                type="button"
                className="wizard-btn-prev"
                disabled={safeStepIdx === 0}
                onClick={() => {
                  setShowContactForm(false);
                  setCurrentStepIdx((idx) => Math.max(0, idx - 1));
                }}
              >
                {lang === 'bn' ? '← পূর্ববর্তী ধাপ' : '← Previous Step'}
              </button>

              {safeStepIdx < totalSteps - 1 ? (
                <button
                  type="button"
                  className="wizard-btn-next"
                  disabled={!currentStepComplete}
                  onClick={() =>
                    setCurrentStepIdx((idx) => Math.min(totalSteps - 1, idx + 1))
                  }
                >
                  {lang === 'bn' ? 'পরবর্তী ধাপ →' : 'Next Step →'}
                </button>
              ) : null}
            </div>
            {!requiredStepsComplete && (
              <p className="admin-subtext" role="status">
                {lang === 'bn'
                  ? 'প্যাকেজ নিশ্চিত করার আগে সব আবশ্যিক ধাপ নির্বাচন করুন।'
                  : 'Complete all required steps before confirming your package.'}
              </p>
            )}
          </div>

          {/* RIGHT: Live Pricing Summary (Only Current & Previously Selected Steps) */}
          <aside className="builder-summary-box">
            <div className="summary-header-row">
              <h4>{lang === 'bn' ? 'প্রাইসিং সামারি' : 'Pricing Summary'}</h4>
              {selectedSummaryItems.length > 0 && (
                <span className="summary-count-pill">
                  {selectedSummaryItems.length}/{totalSteps}{' '}
                  {lang === 'bn' ? 'নির্বাচিত' : 'Selected'}
                </span>
              )}
            </div>

            {selectedSummaryItems.length === 0 ? (
              <div className="summary-empty-state">
                <p>
                  {lang === 'bn'
                    ? 'এখনো কোনো ধাপ নির্বাচন করা হয়নি। বাম পাশ থেকে অপশন নির্বাচন করলে এখানে আপনার নির্বাচিত আইটেম ও মূল্য দেখাবে।'
                    : 'No steps selected yet. Choose an option on the left to see your live pricing breakdown here.'}
                </p>
              </div>
            ) : (
              <>
                <ul className="summary-selected-list">
                  {selectedSummaryItems.map((item) => {
                    const displayedPrice = item.isOneTime
                      ? item.price
                      : item.price * travelers;

                    return (
                    <li
                      key={item.stepId}
                      className="summary-selected-item"
                      onClick={() => setCurrentStepIdx(item.stepIndex)}
                      title={lang === 'bn' ? 'পরিবর্তন করতে ক্লিক করুন' : 'Click to edit step'}
                    >
                      <div className="summary-item-text">
                        <span className="summary-step-label">
                          {item.stepTitle} •{' '}
                          <em className={`charge-badge ${item.isOneTime ? 'fixed' : 'per-pax'}`}>
                            {item.isOneTime
                              ? lang === 'bn'
                                ? 'এককালীন'
                                : 'One-time'
                              : lang === 'bn'
                              ? 'জনপ্রতি'
                              : 'Per person'}
                          </em>
                        </span>
                        <strong className="summary-option-label">{item.optionLabel}</strong>
                        {!item.isOneTime ? (
                          <small className="summary-formula-hint">
                            {item.multipliesByDays
                              ? lang === 'bn'
                                ? `হিসাব: ${formatBDT(item.unitPrice)} × ${item.dayMultiplier} দিন × ${travelers} জন = ${formatBDT(item.price * travelers)}`
                                : `Calculation: ${formatBDT(item.unitPrice)} × ${item.dayMultiplier} days × ${travelers} travelers = ${formatBDT(item.price * travelers)}`
                              : lang === 'bn'
                              ? `হিসাব: ${formatBDT(item.price)} × ${travelers} জন = ${formatBDT(item.price * travelers)}`
                              : `Calculation: ${formatBDT(item.price)} × ${travelers} travelers = ${formatBDT(item.price * travelers)}`}
                          </small>
                        ) : item.multipliesByDays && hasSelectedDuration && item.unitPrice > 0 ? (
                          <small className="summary-formula-hint">
                            {lang === 'bn'
                              ? `${formatBDT(item.unitPrice)} × ${item.dayMultiplier} দিন`
                              : `${formatBDT(item.unitPrice)} × ${item.dayMultiplier} days`}
                          </small>
                        ) : null}
                      </div>
                      <span className="summary-item-price">
                        {displayedPrice > 0
                          ? formatBDT(displayedPrice)
                          : lang === 'bn'
                          ? '৳০'
                          : '৳0'}
                      </span>
                    </li>
                    );
                  })}
                </ul>

                <div className="summary-totals-block">
                  <div className="summary-row-line">
                    <span>
                      {lang === 'bn'
                        ? `জনপ্রতি প্যাকেজ খরচ (× ${travelers} জন)`
                        : `Per-Person Cost (× ${travelers})`}
                    </span>
                    <strong>{formatBDT(perPersonTotal * travelers)}</strong>
                  </div>

                  {oneTimeTotal > 0 && (
                    <div className="summary-row-line">
                      <span>
                        {lang === 'bn'
                          ? 'এককালীন প্যাকেজ চার্জ (স্থির)'
                          : 'One-Time Fixed Charges'}
                      </span>
                      <strong>{formatBDT(oneTimeTotal)}</strong>
                    </div>
                  )}

                  <div className="summary-row-line">
                    <span>{lang === 'bn' ? 'যাত্রী সংখ্যা' : 'Travelers'}</span>
                    <strong>
                      {travelers} {lang === 'bn' ? 'জন' : 'Person(s)'}
                    </strong>
                  </div>

                  <div className="summary-grand-row">
                    <span>
                      {lang === 'bn' ? 'সর্বমোট আনুমানিক খরচ' : 'Estimated Grand Total'}
                    </span>
                    <strong>{formatBDT(grandTotal)}</strong>
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>

      <style jsx>{`
        .builder-section {
          padding: 64px 0;
          background: #f8fafc;
        }

        .builder-header {
          text-align: center;
          max-width: 680px;
          margin: 0 auto 28px;
        }

        .builder-pill {
          display: inline-block;
          background: #e0f2fe;
          color: #0369a1;
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          padding: 5px 14px;
          border-radius: 999px;
          margin-bottom: 10px;
        }

        .builder-header h2 {
          font-size: 1.85rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 8px;
        }

        .builder-header p {
          color: #475569;
          font-size: 0.96rem;
        }

        .builder-stepper-strip {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 10px;
          margin-bottom: 24px;
        }

        .stepper-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #334155;
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .stepper-chip.completed {
          border-color: #16a34a;
          background: #f0fdf4;
          color: #15803d;
        }

        .stepper-chip.current {
          border-color: #1d5ce6;
          background: #1d5ce6;
          color: #ffffff;
        }

        .stepper-num {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          font-size: 0.75rem;
          font-weight: 800;
          background: rgba(15, 23, 42, 0.08);
        }

        .stepper-chip.current .stepper-num {
          background: rgba(255, 255, 255, 0.22);
          color: #ffffff;
        }

        .builder-grid {
          display: grid;
          grid-template-columns: 1.45fr 1fr;
          gap: 24px;
          align-items: start;
        }

        .builder-wizard-box {
          scroll-margin-top: 96px;
        }

        .builder-wizard-box,
        .builder-summary-box {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
        }

        .wizard-top-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .wizard-step-counter {
          font-size: 0.85rem;
          font-weight: 700;
          color: #1d5ce6;
        }

        .wizard-reset-btn {
          background: #fee2e2;
          color: #b91c1c;
          border: none;
          padding: 5px 12px;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
        }

        .wizard-progress-track {
          height: 6px;
          background: #e2e8f0;
          border-radius: 999px;
          overflow: hidden;
          margin-bottom: 18px;
        }

        .wizard-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #1d5ce6, #0ea5e9);
          transition: width 0.25s ease;
        }

        .wizard-step-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 16px;
        }

        .wizard-options-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .wizard-option-group {
          padding: 16px;
          border: 1px solid #dbe3ee;
          border-radius: 14px;
          background: #f8fafc;
        }

        .wizard-option-group h4 {
          margin: 0 0 12px;
          color: #0f172a;
          font-size: 1.08rem;
        }

        .wizard-option-card {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          width: 100%;
          text-align: left;
          background: #ffffff;
          border: 2px solid #e2e8f0;
          border-radius: 14px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.18s ease;
        }

        .wizard-option-card:hover {
          border-color: #93c5fd;
          background: #f8fafc;
        }

        .wizard-option-card.is-selected {
          border-color: #1d5ce6;
          background: #eff6ff;
        }

        .option-radio-dot {
          width: 20px;
          height: 20px;
          min-width: 20px;
          border-radius: 50%;
          border: 2px solid #94a3b8;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 2px;
        }

        .wizard-option-card.is-selected .option-radio-dot {
          border-color: #1d5ce6;
        }

        .option-radio-dot span {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #1d5ce6;
        }

        .option-main-info {
          flex: 1;
        }

        .option-main-info strong {
          display: block;
          font-size: 1rem;
          color: #0f172a;
          margin-bottom: 3px;
        }

        .option-title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }

        .option-price {
          flex-shrink: 0;
          color: #1d5ce6;
          font-size: 0.95rem;
        }

        .option-desc {
          font-size: 0.88rem;
          color: #64748b;
          margin: 0;
        }

        .option-details-list {
          margin: 8px 0 0;
          padding-left: 1.2rem;
          color: #475569;
          font-size: 0.85rem;
          line-height: 1.6;
        }

        .wizard-travelers-bar {
          margin-top: 18px;
          padding: 14px 16px;
          background: #f1f5f9;
          border-radius: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .wizard-travelers-bar strong {
          display: block;
          font-size: 0.95rem;
          color: #0f172a;
        }

        .wizard-travelers-bar small {
          color: #64748b;
          font-size: 0.8rem;
          display: block;
        }

        .travelers-stepper {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          padding: 4px 10px;
        }

        .travelers-stepper button {
          background: none;
          border: none;
          font-size: 1.2rem;
          font-weight: 800;
          color: #1d5ce6;
          cursor: pointer;
          padding: 2px 6px;
        }

        .travelers-stepper span {
          font-weight: 800;
          min-width: 22px;
          text-align: center;
          color: #0f172a;
        }

        .left-contact-form-box {
          margin-top: 22px;
          padding: 20px;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 14px;
        }

        .left-contact-form-box h4 {
          margin: 0 0 4px;
          font-size: 1.05rem;
          font-weight: 800;
          color: #0f172a;
        }

        .left-contact-form-box p {
          margin: 0 0 14px;
          font-size: 0.86rem;
          color: #64748b;
        }

        .left-contact-form-box .alert-error {
          margin-top: 12px;
          padding: 10px 12px;
          border: 1px solid #fca5a5;
          border-radius: 10px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 0.88rem;
          line-height: 1.5;
        }

        .contact-fields-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .contact-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .contact-field label {
          font-size: 0.82rem;
          font-weight: 700;
          color: #334155;
        }

        .contact-field input {
          padding: 10px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          background: #ffffff;
          font-size: 0.9rem;
          color: #0f172a;
        }

        .left-contact-submit-btn {
          width: 100%;
          margin-top: 14px;
          padding: 12px 16px;
          background: linear-gradient(135deg, #1d5ce6, #0284c7);
          color: #ffffff;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.94rem;
          cursor: pointer;
        }

        .left-contact-success {
          margin-top: 12px;
          padding: 12px;
          background: #f0fdf4;
          border: 1px solid #86efac;
          color: #166534;
          border-radius: 10px;
          font-size: 0.86rem;
          line-height: 1.5;
        }

        .wizard-footer-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
        }

        .wizard-btn-prev,
        .wizard-btn-next {
          padding: 11px 18px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.92rem;
          cursor: pointer;
          border: none;
        }

        .wizard-btn-prev {
          background: #f1f5f9;
          color: #334155;
        }

        .wizard-btn-prev:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .wizard-btn-next {
          background: #1d5ce6;
          color: #ffffff;
        }

        .wizard-btn-next:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .builder-summary-box {
          position: sticky;
          top: 84px;
        }

        .summary-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
          padding-bottom: 12px;
          border-bottom: 1px solid #e2e8f0;
        }

        .summary-header-row h4 {
          font-size: 1.1rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
        }

        .summary-count-pill {
          background: #eff6ff;
          color: #1d5ce6;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 999px;
        }

        .summary-empty-state {
          padding: 24px 12px;
          text-align: center;
          color: #64748b;
          font-size: 0.9rem;
          background: #f8fafc;
          border: 1px dashed #cbd5e1;
          border-radius: 12px;
        }

        .summary-selected-list {
          list-style: none;
          padding: 0;
          margin: 0 0 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .summary-selected-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
          padding: 10px 12px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          cursor: pointer;
          transition: border-color 0.15s ease;
        }

        .summary-selected-item:hover {
          border-color: #93c5fd;
        }

        .summary-step-label {
          display: block;
          font-size: 0.75rem;
          color: #64748b;
          margin-bottom: 2px;
        }

        .charge-badge {
          font-style: normal;
          font-weight: 700;
          font-size: 0.7rem;
          padding: 1px 6px;
          border-radius: 999px;
        }

        .charge-badge.fixed {
          background: #fef3c7;
          color: #92400e;
        }

        .charge-badge.per-pax {
          background: #e0f2fe;
          color: #0369a1;
        }

        .summary-option-label {
          display: block;
          font-size: 0.9rem;
          color: #0f172a;
        }

        .summary-formula-hint {
          display: block;
          font-size: 0.76rem;
          color: #0369a1;
          font-weight: 600;
          margin-top: 2px;
        }

        .summary-item-price {
          font-weight: 800;
          font-size: 0.9rem;
          color: #1d5ce6;
          white-space: nowrap;
        }

        .summary-totals-block {
          border-top: 1px solid #e2e8f0;
          padding-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .summary-row-line {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          color: #475569;
        }

        .summary-grand-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 6px;
          padding-top: 10px;
          border-top: 2px dashed #cbd5e1;
          font-size: 1.05rem;
          color: #0f172a;
        }

        .summary-grand-row strong {
          font-size: 1.3rem;
          font-weight: 800;
          color: #1d5ce6;
        }

        @media (max-width: 900px) {
          .builder-grid {
            grid-template-columns: 1fr;
          }

          .builder-summary-box {
            position: static;
          }
        }

        @media (max-width: 600px) {
          .contact-fields-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        <style jsx global>{`
          .builder-section .wizard-option-card {
            appearance: none;
            display: flex;
            align-items: flex-start;
            gap: 14px;
            width: 100%;
            padding: 16px;
            border: 1px solid #dbe3ee;
            border-radius: 14px;
            background: #ffffff;
            color: #0f172a;
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
          }

          .builder-section .wizard-option-card:hover {
            border-color: #93c5fd;
            box-shadow: 0 6px 18px rgba(29, 92, 230, 0.08);
          }

          .builder-section .wizard-option-card.is-selected {
            border: 2px solid #1d5ce6;
            padding: 15px;
            background: #eff6ff;
            box-shadow: 0 6px 18px rgba(29, 92, 230, 0.1);
          }

          .builder-section .option-radio-dot {
            display: flex;
            flex: 0 0 20px;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            margin-top: 2px;
            border: 2px solid #94a3b8;
            border-radius: 50%;
          }

          .builder-section .wizard-option-card.is-selected .option-radio-dot {
            border-color: #1d5ce6;
          }

          .builder-section .option-radio-dot span {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: #1d5ce6;
          }

          .builder-section .option-main-info {
            flex: 1;
            min-width: 0;
          }

          .builder-section .option-title-row {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 12px;
          }

          .builder-section .option-title-row strong {
            display: block;
            margin: 0;
            color: #0f172a;
            font-size: 1rem;
          }

          .builder-section .option-price {
            flex: 0 0 auto;
            padding: 4px 10px;
            border-radius: 999px;
            background: #e0edff;
            color: #1649b8;
            font-size: 0.9rem;
            font-weight: 800;
          }

          .builder-section .option-desc {
            margin: 6px 0 0;
            color: #64748b;
            font-size: 0.88rem;
          }

          .builder-section .option-details-list {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
            gap: 6px 16px;
            margin: 12px 0 0;
            padding: 12px 0 0;
            border-top: 1px solid #e2e8f0;
            list-style: none;
            color: #475569;
            font-size: 0.84rem;
            line-height: 1.5;
          }

          .builder-section .option-details-list li {
            position: relative;
            padding-left: 18px;
          }

          .builder-section .option-details-list li::before {
            position: absolute;
            left: 0;
            color: #1d5ce6;
            content: '✓';
            font-weight: 800;
          }

          @media (max-width: 600px) {
            .builder-section .wizard-option-card {
              gap: 10px;
              padding: 12px;
            }

            .builder-section .wizard-option-card.is-selected {
              padding: 11px;
            }

            .builder-section .option-details-list {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
    </section>
  );
}
