import { ensureUmrahInquiryDetailsTable } from '@/lib/umrahInquiryDetails';

export async function ensureFlightInquiryTable(db) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS flight_inquiries (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      reference_code VARCHAR(64) NOT NULL UNIQUE,
      customer_name VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(64) NOT NULL,
      customer_email VARCHAR(255) NOT NULL DEFAULT '',
      notes TEXT NULL,
      trip_type VARCHAR(64) NOT NULL DEFAULT 'One Way',
      from_route VARCHAR(255) NOT NULL DEFAULT '',
      to_route VARCHAR(255) NOT NULL DEFAULT '',
      depart_date VARCHAR(32) NOT NULL DEFAULT '',
      return_date VARCHAR(32) NOT NULL DEFAULT 'N/A',
      second_leg VARCHAR(255) NOT NULL DEFAULT 'N/A',
      travelers INT NOT NULL DEFAULT 1,
      cabin_class VARCHAR(64) NOT NULL DEFAULT 'Economy',
      airline VARCHAR(255) NOT NULL DEFAULT '',
      departure_time VARCHAR(64) NOT NULL DEFAULT '',
      arrival_time VARCHAR(64) NOT NULL DEFAULT '',
      price_per_person DECIMAL(12,2) NOT NULL DEFAULT 0,
      total_flight_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
      email_sent TINYINT(1) NOT NULL DEFAULT 0,
      status VARCHAR(32) NOT NULL DEFAULT 'new',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_flight_created_at (created_at),
      INDEX idx_flight_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export async function ensureInquiryTables(db) {
  await ensureFlightInquiryTable(db);
  await ensureUmrahInquiryDetailsTable(db);
}
