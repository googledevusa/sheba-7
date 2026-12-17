export async function ensureUmrahInquiryDetailsTable(db) {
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
        Math.floor(Number(item?.durationMultiplier) || 1)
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
