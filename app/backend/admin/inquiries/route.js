import { NextResponse } from 'next/server';
import db from '@/lib/mysql';
import { hasValidAdminSession } from '@/lib/admin-auth';
import {
  ensureFlightInquiryTable,
  ensureInquiryTables,
} from '@/lib/inquiryTables';
import {
  createUmrahBookingSnapshot,
  ensureUmrahInquiryDetailsTable,
} from '@/lib/umrahInquiryDetails';
import { generateReferenceCode } from '@/lib/inquiryMailer';

export async function POST(request) {
  try {
    if (!hasValidAdminSession(request)) {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
    }

    const body = await request.json();
    if (body?.action !== 'create_umrah') {
      return NextResponse.json({ error: 'Unsupported inquiry action.' }, { status: 400 });
    }

    const contact = body.contact || {};
    const umrahData = body.umrahData || {};
    const customerName = String(contact.name || '').trim();
    const customerPhone = String(contact.phone || '').trim();
    const customerEmail = String(contact.email || '').trim();
    if (!customerName || !customerPhone) {
      return NextResponse.json({ error: 'Customer name and phone are required.' }, { status: 400 });
    }
    if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json({ error: 'Enter a valid customer email address.' }, { status: 400 });
    }

    const travelers = Math.min(500, Math.max(1, Math.floor(Number(umrahData.travelers) || 1)));
    const bookingSnapshot = createUmrahBookingSnapshot(umrahData.selectedItems, travelers);
    const durationDays = Math.min(120, Math.max(1, Math.floor(Number(umrahData.durationDays) || 7)));
    const referenceCode = generateReferenceCode('UMR-ADM');
    const packageName = String(umrahData.packageName || `Custom ${durationDays}-Day Umrah Package`).slice(0, 255);

    await ensureInquiryTables(db);
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query(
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
          String(contact.notes || '').trim(),
          packageName,
          durationDays,
          travelers,
          String(umrahData.makkahHotel || 'Custom Selection'),
          String(umrahData.madinahHotel || 'Custom Selection'),
          String(umrahData.transportType || 'Custom Selection'),
          umrahData.visaIncluded ? 1 : 0,
          bookingSnapshot.pricing.perPersonSubtotal,
          bookingSnapshot.pricing.total,
        ]
      );
      await connection.query(
        `INSERT INTO umrah_inquiry_details (reference_code, selected_data)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE selected_data = VALUES(selected_data)`,
        [referenceCode, JSON.stringify(bookingSnapshot)]
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    return NextResponse.json({ success: true, referenceCode });
  } catch (error) {
    console.error('POST /backend/admin/inquiries error:', error);
    return NextResponse.json(
      { error: `Unable to create Umrah order${error?.code ? ` (${error.code})` : ''}: ${error?.message || 'Database error'}` },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    if (!hasValidAdminSession(request)) {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';

    await ensureInquiryTables(db);

    let flights = [];
    let umrah = [];

    if (type === 'all' || type === 'flights') {
      const [flightRows] = await db.query(
        'SELECT * FROM flight_inquiries ORDER BY created_at DESC LIMIT 200'
      );
      flights = flightRows;
    }

    if (type === 'all' || type === 'umrah') {
      const [umrahRows] = await db.query(
        `SELECT inquiries.*, details.selected_data
         FROM umrah_inquiries AS inquiries
         LEFT JOIN umrah_inquiry_details AS details
           ON details.reference_code = inquiries.reference_code
         ORDER BY inquiries.created_at DESC
         LIMIT 200`
      );
      umrah = umrahRows.map((row) => {
        if (!row.selected_data) return { ...row, selected_data: null };
        try {
          return { ...row, selected_data: JSON.parse(row.selected_data) };
        } catch {
          return { ...row, selected_data: null };
        }
      });
    }

    return NextResponse.json({ flights, umrah });
  } catch (error) {
    console.error('GET /backend/admin/inquiries error:', error);
    return NextResponse.json(
      {
        error: `Failed to load inquiries${error?.code ? ` (${error.code})` : ''}: ${error?.message || 'Database error'}`,
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    if (!hasValidAdminSession(request)) {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
    }

    const { source, id, status } = await request.json();
    const allowedStatuses = new Set(['new', 'contacted', 'confirmed', 'cancelled']);

    if (!['flight', 'umrah'].includes(source) || !allowedStatuses.has(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    if (source === 'umrah') {
      await ensureUmrahInquiryDetailsTable(db);
    } else {
      await ensureFlightInquiryTable(db);
    }
    const table = source === 'umrah' ? 'umrah_inquiries' : 'flight_inquiries';
    await db.query(`UPDATE ${table} SET status = ? WHERE id = ?`, [status, id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /backend/admin/inquiries error:', error);
    return NextResponse.json(
      { error: `Failed to update inquiry status${error?.code ? ` (${error.code})` : ''}: ${error?.message || 'Database error'}` },
      { status: 500 }
    );
  }
}
