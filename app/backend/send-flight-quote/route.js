import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';
import {
  generateReferenceCode,
  sendInquiryEmails,
} from '@/lib/inquiryMailer';
import { ensureFlightInquiryTable } from '@/lib/inquiryTables';

export async function POST(request) {
  try {
    const body = await request.json();
    const { contact = {}, flightData = {}, lang = 'en' } = body;

    if (!contact.name || !contact.phone || !contact.email) {
      return NextResponse.json(
        { success: false, error: 'Name, phone, and email are required.' },
        { status: 400 }
      );
    }

    if (!pool || typeof pool.query !== 'function') {
      throw new Error('MySQL pool is not initialized in @/lib/mysql');
    }

    const referenceCode = generateReferenceCode('FLT');

    await ensureFlightInquiryTable(pool);

    await pool.query(
      `INSERT INTO flight_inquiries (
        reference_code, customer_name, customer_phone, customer_email, notes,
        trip_type, from_route, to_route, depart_date, return_date, second_leg,
        travelers, cabin_class, airline, departure_time, arrival_time,
        price_per_person, total_flight_cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        referenceCode,
        String(contact.name).trim(),
        String(contact.phone).trim(),
        String(contact.email).trim(),
        String(contact.notes || '').trim(),
        String(flightData.tripType || 'One Way'),
        String(flightData.from || ''),
        String(flightData.to || ''),
        String(flightData.departDate || ''),
        String(flightData.returnDate || 'N/A'),
        String(flightData.secondLeg || 'N/A'),
        Number(flightData.travelers || 1),
        String(flightData.cabinClass || 'Economy'),
        String(flightData.airline || ''),
        String(flightData.departureTime || ''),
        String(flightData.arrivalTime || ''),
        Number(flightData.pricePerPerson || 0),
        Number(flightData.totalFlightCost || 0),
      ]
    );

    let emailSent = false;
    let mailError = '';

    try {
      emailSent = await sendInquiryEmails({
        referenceCode,
        inquiryType: 'Flight Search',
        contact,
        lang,
        summaryRows: [
          { label: 'Reference', value: referenceCode },
          { label: 'Route', value: `${flightData.from || ''} → ${flightData.to || ''}` },
          { label: 'Trip Type', value: flightData.tripType || 'One Way' },
          {
            label: 'Dates',
            value: `${flightData.departDate || ''}${
              flightData.returnDate && flightData.returnDate !== 'N/A'
                ? ` ↔ ${flightData.returnDate}`
                : ''
            }`,
          },
          { label: 'Airline', value: flightData.airline || 'N/A' },
          {
            label: 'Schedule',
            value: `Dep: ${flightData.departureTime || 'N/A'} | Arr: ${
              flightData.arrivalTime || 'N/A'
            }`,
          },
          {
            label: 'Travelers & Class',
            value: `${flightData.travelers || 1} (${flightData.cabinClass || 'Economy'})`,
          },
          {
            label: 'Estimated Cost',
            value: `৳${Number(flightData.totalFlightCost || 0).toLocaleString('en-US')} (৳${Number(
              flightData.pricePerPerson || 0
            ).toLocaleString('en-US')}/pax)`,
          },
        ],
      });

      await pool.query(
        'UPDATE flight_inquiries SET email_sent = ? WHERE reference_code = ?',
        [emailSent ? 1 : 0, referenceCode]
      );
    } catch (smtpErr) {
      console.error('Email delivery or status update error in /backend/send-flight-quote:', smtpErr);
      emailSent = false;
      mailError = smtpErr?.message || 'SMTP delivery failed';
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
            : `Saved (${referenceCode}), but SMTP credentials are missing or email failed.`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      saved: true,
      referenceCode,
      emailSent: true,
    });
  } catch (error) {
    console.error('POST /backend/send-flight-quote error:', error);
    return NextResponse.json(
      {
        success: false,
        error: `Failed to save flight inquiry or send email: ${error.message}`,
      },
      { status: 500 }
    );
  }
}
