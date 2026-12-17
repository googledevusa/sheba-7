import { NextResponse } from 'next/server';
import db from '@/lib/mysql';
import { hasValidAdminSession } from '@/lib/admin-auth';
import {
  ensureFlightInquiryTable,
  ensureInquiryTables,
} from '@/lib/inquiryTables';
import { ensureUmrahInquiryDetailsTable } from '@/lib/umrahInquiryDetails';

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
    console.error('GET /api/admin/inquiries error:', error);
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
    console.error('PATCH /api/admin/inquiries error:', error);
    return NextResponse.json(
      { error: `Failed to update inquiry status${error?.code ? ` (${error.code})` : ''}: ${error?.message || 'Database error'}` },
      { status: 500 }
    );
  }
}
