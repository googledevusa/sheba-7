export async function ensureUmrahInquiryDetailsTable(db) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS umrah_inquiries (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      reference_code VARCHAR(64) NOT NULL UNIQUE,
      customer_name VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(64) NOT NULL,
      customer_email VARCHAR(255) NOT NULL DEFAULT '',
      notes TEXT NULL,
      package_name VARCHAR(255) NOT NULL DEFAULT 'Custom Umrah Package',
      duration_days INT NOT NULL DEFAULT 7,
      travelers INT NOT NULL DEFAULT 1,
      makkah_hotel VARCHAR(255) NOT NULL DEFAULT '',
      madinah_hotel VARCHAR(255) NOT NULL DEFAULT '',
      transport_type VARCHAR(255) NOT NULL DEFAULT '',
      visa_included TINYINT(1) NOT NULL DEFAULT 0,
      price_per_person DECIMAL(12,2) NOT NULL DEFAULT 0,
      total_package_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
      email_sent TINYINT(1) NOT NULL DEFAULT 0,
      status VARCHAR(32) NOT NULL DEFAULT 'new',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_umrah_created_at (created_at),
      INDEX idx_umrah_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS umrah_inquiry_details (
      reference_code VARCHAR(64) NOT NULL PRIMARY KEY,
      selected_data LONGTEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export function createUmrahBookingSnapshot(selectedItems, travelers) {
  const quantity = Math.max(1, Math.floor(Number(travelers) || 1));
  const items = (Array.isArray(selectedItems) ? selectedItems : [])
    .slice(0, 100)
    .map((item, index) => {
      const isOneTime = Boolean(item?.isOneTime);
      const unitPrice = Math.max(0, Math.round(Number(item?.unitPrice) || 0));
      const durationMultiplier = Math.max(
        1,
        Math.min(365, Math.floor(Number(item?.durationMultiplier) || 1))
      );
      const amountPerPerson = Math.max(
        0,
        Math.round(Number(item?.amountPerPerson) || unitPrice * durationMultiplier)
      );
      const itemQuantity = isOneTime ? 1 : quantity;
      const lineTotal = amountPerPerson * itemQuantity;

      return {
        id: String(item?.id || `item-${index + 1}`).slice(0, 100),
        stepKey: String(item?.stepKey || item?.id || '').slice(0, 100),
        stepIndex: Number.isFinite(Number(item?.stepIndex))
          ? Math.max(0, Math.floor(Number(item.stepIndex)))
          : index,
        stepTitle: String(item?.stepTitle || item?.label || `Step ${index + 1}`).slice(0, 200),
        optionLabel: String(item?.optionLabel || item?.value || '').slice(0, 300),
        unitPrice,
        durationMultiplier,
        amountPerPerson,
        isOneTime,
        quantity: itemQuantity,
        lineTotal,
      };
    });

  const perPersonSubtotal = items
    .filter((item) => !item.isOneTime)
    .reduce((sum, item) => sum + item.amountPerPerson, 0);
  const fixedCharges = items
    .filter((item) => item.isOneTime)
    .reduce((sum, item) => sum + item.amountPerPerson, 0);
  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);

  return {
    travelers: quantity,
    items,
    pricing: {
      currency: 'BDT',
      perPersonSubtotal,
      fixedCharges,
      total,
    },
  };
}
