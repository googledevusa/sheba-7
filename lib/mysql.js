import mysql from 'mysql2/promise';

const globalForMysql = globalThis;

const pool =
  globalForMysql.__shebaMysqlPool ||
  mysql.createPool({
    host: process.env.DB_HOST || process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306),
    user: process.env.DB_USER || process.env.MYSQL_USER || 'root',
    password: process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD || '',
    database: process.env.DB_NAME || process.env.MYSQL_DATABASE || '',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForMysql.__shebaMysqlPool = pool;
}

export async function query(sql, params = []) {
  return pool.execute(sql, params);
}

export function getMysqlPool() {
  return pool;
}

export { pool };
export default pool;
