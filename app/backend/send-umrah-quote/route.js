import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';
import {
  generateReferenceCode,
  sendInquiryEmails,
} from '@/lib/inquiryMailer';
import {
  createUmrahBookingSnapshot,
  ensureUmrahInquiryDetailsTable,
} from '@/lib/umrahInquiryDetails';
import { ensureInquiryTables } from '@/lib/inquiryTables';

const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      contact = {},
      umrahData = {},
      lang = 'bn',
    } = body;

    const customerName = String(contact.name || body.name || '').trim();
    const customerPhone = String(contact.phone || body.phone || '').trim();
    const customerEmail = String(contact.email || body.email || '').trim();
    const customerNotes = String(contact.notes || body.notes || '').trim();

    if (!customerName || !customerPhone) {
      return NextResponse.json(
        { success: false, error: 'Name and phone number are required.' },
        { status: 400 }
      );
    }

    if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (!pool || typeof pool.query !== 'function') {
      throw new Error('MySQL pool is not initialized in @/lib/mysql');
    }

    const referenceCode = generateReferenceCode('UMR');

    const packageName = String(
      umrahData.packageName || body.packageName || 'Custom Umrah Package'
    );
    const durationDays = Number(
      umrahData.durationDays ?? umrahData.duration ?? body.duration ?? 7
    );
    const travelers = Math.max(
      1,
      Number(umrahData.travelers ?? body.travelers ?? 1)
    );
    const makkahHotel = String(
      umrahData.makkahHotel || body.makkahHotel || 'Custom Selection'
    );
    const madinahHotel = String(
      umrahData.madinahHotel || body.madinahHotel || 'Custom Selection'
    );
    const transportType = String(
      umrahData.transportType || body.transportType || 'Custom Selection'
    );
    const visaIncluded =
      umrahData.visaIncluded !== undefined ? Boolean(umrahData.visaIncluded) : true;

    const submittedTotalPackageCost = Number(
      umrahData.totalPackageCost ??
        umrahData.totalPrice ??
        body.totalPrice ??
        0
    );
    const submittedPricePerPerson = Number(
      umrahData.pricePerPerson ??
        (travelers > 0
          ? Math.round(submittedTotalPackageCost / travelers)
          : submittedTotalPackageCost)
    );
    const bookingSnapshot = createUmrahBookingSnapshot(
      umrahData.selectedItems || umrahData.selections,
      travelers
    );
    const hasItemizedPrices = bookingSnapshot.items.length > 0;
    const fixedChargesFromSubmittedTotal = Math.max(
      0,
      submittedTotalPackageCost - submittedPricePerPerson * travelers
    );
    if (!hasItemizedPrices) {
      bookingSnapshot.pricing = {
        currency: 'BDT',
        perPersonSubtotal: submittedPricePerPerson,
        fixedCharges: fixedChargesFromSubmittedTotal,
        total: submittedTotalPackageCost,
      };
    }
    const pricePerPerson = bookingSnapshot.pricing.perPersonSubtotal;
    const totalPackageCost = bookingSnapshot.pricing.total;

    await ensureInquiryTables(pool);

    await pool.query(
      `INSERT INTO umrah_inquiries (
        reference_code, customer_name, customer_phone, customer_email, notes,
        package_name, duration_days, travelers, makkah_hotel, madinah_hotel,
        transport_type, visa_included, price_per_person, total_package_cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        referenceCode,
        customerName,
        customerPhone,
        customerEmail,
        customerNotes,
        packageName,
        durationDays,
        travelers,
        makkahHotel,
        madinahHotel,
        transportType,
        visaIncluded ? 1 : 0,
        pricePerPerson,
        totalPackageCost,
      ]
    );

    await pool.query(
      `INSERT INTO umrah_inquiry_details (reference_code, selected_data)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE selected_data = VALUES(selected_data)`,
      [referenceCode, JSON.stringify(bookingSnapshot)]
    );

    let emailSent = false;
    let mailError = '';

    const selectedItemRows = bookingSnapshot.items.map((item) => {
      const calculation = item.isOneTime
        ? item.durationMultiplier > 1
          ? `${formatBDT(item.unitPrice)} × ${item.durationMultiplier} days = ${formatBDT(item.lineTotal)}`
          : `Fixed charge: ${formatBDT(item.lineTotal)}`
        : item.durationMultiplier > 1
        ? `${formatBDT(item.unitPrice)} × ${item.durationMultiplier} days × ${travelers} = ${formatBDT(item.lineTotal)}`
        : `${formatBDT(item.amountPerPerson)} × ${travelers} = ${formatBDT(item.lineTotal)}`;
      return {
        label: `${item.stepTitle}: ${item.optionLabel}`,
        value: calculation,
      };
    });

    try {
      emailSent = await sendInquiryEmails({
        referenceCode,
        inquiryType: 'Umrah Package Builder',
        contact: {
          name: customerName,
          phone: customerPhone,
          email: customerEmail,
          notes: customerNotes,
        },
        lang,
        summaryRows: [
          { label: 'Reference', value: referenceCode },
          { label: 'Package', value: packageName },
          { label: 'Duration', value: `${durationDays} Days` },
          { label: 'Travelers', value: `${travelers}` },
          { label: 'Makkah Hotel', value: makkahHotel },
          { label: 'Madinah Hotel', value: madinahHotel },
          { label: 'Transport', value: transportType },
          { label: 'Umrah Visa', value: visaIncluded ? 'Included' : 'Not Included' },
          ...selectedItemRows,
          { label: 'Per-person subtotal', value: formatBDT(pricePerPerson) },
          { label: 'One-time charges', value: formatBDT(bookingSnapshot.pricing.fixedCharges) },
          { label: 'Travelers', value: `${travelers}` },
          { label: 'Grand total', value: formatBDT(totalPackageCost) },
        ],
      });

      await pool.query(
        'UPDATE umrah_inquiries SET email_sent = ? WHERE reference_code = ?',
        [emailSent ? 1 : 0, referenceCode]
      );
    } catch (smtpErr) {
      console.error('Email delivery or status update error in /backend/send-umrah-quote:', smtpErr);
      emailSent = false;
      mailError = smtpErr?.message || 'Email delivery failed';
    }

    if (!emailSent) {
      return NextResponse.json(
        {
          success: false,
          saved: true,
          referenceCode,
          emailSent: false,
          error: mailError
            ? `Saved (${referenceCode}), but email failed: ${mailError}`
            : `Saved (${referenceCode}), but email failed to send.`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      saved: true,
      referenceCode,
      emailSent,
    });
  } catch (error) {
    console.error('POST /backend/send-umrah-quote error:', error);
    return NextResponse.json(
      {
        success: false,
        error: `Failed to save Umrah inquiry: ${error.message}`,
      },
      { status: 500 }
    );
  }
}
