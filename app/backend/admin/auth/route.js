import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_SECONDS,
  createAdminSessionToken,
  hasValidAdminSession,
  verifyAdminPasscode,
} from '@/lib/admin-auth';

export const runtime = 'nodejs';

export async function GET(request) {
  try {
    return NextResponse.json(
      { authorized: hasValidAdminSession(request) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Admin authentication is not configured:', error);
    return NextResponse.json(
      { authorized: false, error: 'Admin authentication is not configured.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(request) {
  try {
    if (!process.env.ADMIN_PASSCODE) {
      throw new Error('ADMIN_PASSCODE is not configured.');
    }

    const body = await request.json();
    if (!verifyAdminPasscode(body?.passcode)) {
      return NextResponse.json({ authorized: false }, { status: 401 });
    }

    const response = NextResponse.json(
      { authorized: true },
      { headers: { 'Cache-Control': 'no-store' } }
    );
    response.cookies.set(ADMIN_SESSION_COOKIE, createAdminSessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: ADMIN_SESSION_SECONDS,
      path: '/backend',
    });
    return response;
  } catch (error) {
    console.error('Admin sign-in failed:', error);
    return NextResponse.json(
      { authorized: false, error: 'Unable to sign in. Check server configuration.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authorized: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/backend',
  });
  return response;
}
