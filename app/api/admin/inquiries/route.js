import { NextResponse } from 'next/server';
import db from '@/lib/mysql';
import { hasValidAdminSession } from '@/lib/admin-auth';

export async function GET(request) {
  try {
    if (!hasValidAdminSession(request)) {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';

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
        'SELECT * FROM umrah_inquiries ORDER BY created_at DESC LIMIT 200'
      );
      umrah = umrahRows;
    }

    return NextResponse.json({ flights, umrah });
  } catch (error) {
    console.error('GET /api/admin/inquiries error:', error);
    return NextResponse.json(
      { error: 'Failed to load inquiries' },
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

    const table = source === 'umrah' ? 'umrah_inquiries' : 'flight_inquiries';
    await db.query(`UPDATE ${table} SET status = ? WHERE id = ?`, [status, id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/admin/inquiries error:', error);
    return NextResponse.json(
      { error: 'Failed to update inquiry status' },
      { status: 500 }
    );
  }
}
