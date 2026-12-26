import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { hasValidAdminSession } from '@/lib/admin-auth';
import { getMysqlPool } from '@/lib/mysql';

export const runtime = 'nodejs';

const TABLE_NAME = 'sheba_site_data';
const DATA_KEY = 'site';
const dataFilePath = path.join(process.cwd(), 'lib', 'site-data.json');

async function ensureInitialized(pool) {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
      config_key VARCHAR(64) NOT NULL PRIMARY KEY,
      payload LONGTEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const seedData = await fs.readFile(dataFilePath, 'utf8');
  await pool.execute(
    `INSERT IGNORE INTO ${TABLE_NAME} (config_key, payload) VALUES (?, ?)`,
    [DATA_KEY, seedData]
  );
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export async function GET() {
  try {
    const pool = getMysqlPool();
    await ensureInitialized(pool);
    const [rows] = await pool.execute(
      `SELECT payload FROM ${TABLE_NAME} WHERE config_key = ?`,
      [DATA_KEY]
    );

    if (!rows.length) {
      throw new Error('Site data row is missing after initialization.');
    }

    return NextResponse.json(JSON.parse(rows[0].payload), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Unable to load site data from MySQL:', error);
    return NextResponse.json(
      { error: 'Unable to load site data from the database.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(request) {
  try {
    if (!hasValidAdminSession(request)) {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
    }

    const updates = await request.json();
    if (
      !isPlainObject(updates) ||
      (Object.hasOwn(updates, 'adminConfig') && !isPlainObject(updates.adminConfig))
    ) {
      return NextResponse.json({ error: 'Invalid site data.' }, { status: 400 });
    }

    const pool = getMysqlPool();
    await ensureInitialized(pool);
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        `SELECT payload FROM ${TABLE_NAME} WHERE config_key = ? FOR UPDATE`,
        [DATA_KEY]
      );
      const currentData = rows.length ? JSON.parse(rows[0].payload) : {};
      const nextData = { ...currentData, ...updates };

      await connection.execute(
        `UPDATE ${TABLE_NAME} SET payload = ? WHERE config_key = ?`,
        [JSON.stringify(nextData), DATA_KEY]
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unable to save site data to MySQL:', error);
    return NextResponse.json(
      { error: 'Unable to save site data to the database.' },
      { status: 500 }
    );
  }
}
