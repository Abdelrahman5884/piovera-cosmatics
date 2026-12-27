import pioveraLogoLight from '../assets/piovera-logo-light.png';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from './formatters';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveLogoAbsoluteUrl() {
  try {
    return new URL(pioveraLogoLight, window.location.origin).href;
  } catch {
    return pioveraLogoLight;
  }
}

export function buildOrderInvoiceHtml(order, { storePhone = '01028491560', format = 'a4' } = {}) {
  const isThermal = format === 'thermal';
  const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
  const paymentLabel = order.payment?.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash';
  const logoUrl = resolveLogoAbsoluteUrl();
  const invoiceNumber = `INV-${order.orderCode || order.id}`;
  const createdAtLabel = formatDateTime(order.createdAt);
  const items = Array.isArray(order.items) ? order.items : [];
  const shippingFee = Number(order.shippingFee) || 0;
  const discount = Number(order.discount) || 0;
  const subtotal = Number(order.subtotal) || 0;
  const total = Number(order.total) || 0;

  const itemRowsHtml = items
    .map((item, idx) => {
      const qty = Number(item.quantity) || 1;
      const unitPrice = Number(item.price) || 0;
      const lineTotal = unitPrice * qty;

      if (isThermal) {
        return `
          <tr>
            <td class="item-name">${escapeHtml(item.name)}</td>
            <td class="num">${qty}</td>
            <td class="num">${escapeHtml(formatCurrency(lineTotal))}</td>
          </tr>
        `;
      }

      return `
        <tr>
          <td class="idx">${idx + 1}</td>
          <td class="item-name">
            <div class="name-main">${escapeHtml(item.name)}</div>
          </td>
          <td class="num">${qty}</td>
          <td class="num">${escapeHtml(formatCurrency(unitPrice))}</td>
          <td class="num strong">${escapeHtml(formatCurrency(lineTotal))}</td>
        </tr>
      `;
    })
    .join('');

  const backupPhoneHtml = order.customer?.backupPhone
    ? ` <span dir="ltr">(${escapeHtml(order.customer.backupPhone)})</span>`
    : '';

  const notesHtml = order.customer?.notes
    ? `<div class="notes-box"><strong>ملاحظات العميلة:</strong> ${escapeHtml(order.customer.notes)}</div>`
    : '';

  const discountRowHtml =
    discount > 0
      ? `<div class="sum-row discount">
           <span>الخصم ${order.couponCode ? `(${escapeHtml(order.couponCode)})` : ''}</span>
           <span>- ${escapeHtml(formatCurrency(discount))}</span>
         </div>`
      : '';

  const pageCss = isThermal
    ? `
      @page { size: 80mm auto; margin: 4mm; }
      body { width: 72mm; margin: 0 auto; font-size: 11px; }
      .sheet { padding: 6px 4px; border: none; box-shadow: none; }
      .header { flex-direction: column; text-align: center; gap: 6px; padding-bottom: 10px; border-bottom: 1px dashed #94A3B8; }
      .logo { height: 42px; margin: 0 auto; }
      .inv-meta { text-align: center; }
      .grid-2 { display: block; margin: 10px 0; }
      .info-card { padding: 6px 0; border: none; border-bottom: 1px dashed #CBD5E1; border-radius: 0; background: transparent; margin-bottom: 6px; }
      table { margin-top: 8px; font-size: 11px; }
      th, td { padding: 5px 3px; }
      .totals-wrap { margin-top: 10px; width: 100%; }
      .sum-total { font-size: 13px; padding: 7px 8px; }
      .footer { margin-top: 12px; padding-top: 8px; font-size: 10px; }
    `
    : `
      @page { size: A4; margin: 12mm; }
      body { background: #ffffff; font-size: 13px; }
      .sheet { max-width: 780px; margin: 0 auto; padding: 24px 28px; border: 1px solid #DCEBF2; border-radius: 16px; }
      .header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-bottom: 18px; border-bottom: 2px solid #00B2E3; }
      .logo { height: 64px; width: auto; object-fit: contain; }
      .inv-meta { text-align: left; }
      .grid-2 { display: grid; grid-template-columns: 1.35fr 1fr; gap: 14px; margin: 18px 0; }
      .info-card { background: #F8FCFE; border: 1px solid #DCEBF2; border-radius: 12px; padding: 12px 14px; }
      table { margin-top: 14px; font-size: 12.5px; }
      th, td { padding: 10px 10px; }
      .totals-wrap { margin-top: 16px; margin-right: auto; width: 290px; }
      .sum-total { font-size: 15px; padding: 10px 12px; }
      .footer { margin-top: 24px; padding-top: 14px; font-size: 11.5px; }
    `;

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>فاتورة ${escapeHtml(order.orderCode || '')} — Piovera</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      font-family: "Cairo", "Segoe UI", Tahoma, Arial, sans-serif;
      color: #0B1622;
      margin: 0;
      padding: 0;
      line-height: 1.55;
      background: #ffffff;
    }
    .brand-col { display: flex; align-items: center; gap: 12px; }
    .brand-sub { font-size: 11px; color: #475569; margin-top: 2px; font-weight: 600; }
    .inv-title { font-size: 18px; font-weight: 800; color: #0B1622; margin: 0; }
    .inv-code { font-size: 13px; font-weight: 800; color: #008BB8; direction: ltr; display: inline-block; margin-top: 2px; }
    .inv-date { font-size: 11.5px; color: #475569; margin-top: 3px; }
    .status-pill {
      display: inline-block;
      margin-top: 5px;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: #E6F7FC;
      color: #007CA3;
      border: 1px solid #B6E6F6;
    }
    .card-title { font-size: 11.5px; font-weight: 800; color: #008BB8; margin: 0 0 6px; }
    .row-line { margin: 3px 0; color: #334155; font-size: 12px; }
    .row-line strong { color: #0B1622; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #0B1622; color: #ffffff; }
    th { font-weight: 700; text-align: right; }
    th.num, td.num { text-align: center; white-space: nowrap; }
    th.idx, td.idx { text-align: center; width: 36px; }
    tbody tr { border-bottom: 1px solid #E2EFF6; }
    tbody tr:nth-child(even) { background: #F8FCFE; }
    .name-main { font-weight: 700; color: #0B1622; }
    .strong { font-weight: 800; color: #0B1622; }
    .notes-box {
      margin-top: 12px;
      padding: 9px 12px;
      border-radius: 10px;
      background: #F6FAFD;
      border: 1px solid #DCEBF2;
      font-size: 12px;
      color: #334155;
    }
    .totals-wrap { border: 1px solid #DCEBF2; border-radius: 12px; overflow: hidden; }
    .sum-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 7px 12px;
      font-size: 12.5px;
      color: #334155;
      border-bottom: 1px solid #EEF7FB;
    }
    .sum-row.discount { color: #166534; font-weight: 700; background: #F0FDF4; }
    .sum-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 800;
      background: #0B1622;
      color: #ffffff;
    }
    .sum-total .amount { color: #38C6F0; }
    .footer {
      border-top: 1px dashed #CBD5E1;
      text-align: center;
      color: #64748B;
    }
    .footer strong { color: #0B1622; }
    @media print {
      .sheet { border: none; padding: 0; max-width: none; }
    }
    ${pageCss}
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="brand-col">
        <img class="logo" src="${escapeHtml(logoUrl)}" alt="Piovera" />
        ${
          isThermal
            ? ''
            : `<div>
                <div style="font-size:15px;font-weight:800;color:#0B1622;">Piovera Cosmatics</div>
                <div class="brand-sub">GO SMOOTH Hair Care • خدمة العملاء: <span dir="ltr">${escapeHtml(storePhone)}</span></div>
              </div>`
        }
      </div>
      <div class="inv-meta">
        <h1 class="inv-title">فاتورة طلب</h1>
        <div class="inv-code">${escapeHtml(invoiceNumber)}</div>
        <div class="inv-date">${escapeHtml(createdAtLabel)}</div>
        <div class="status-pill">${escapeHtml(statusMeta.shortLabel)}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="info-card">
        <div class="card-title">بيانات العميلة والشحن</div>
        <div class="row-line"><strong>الاسم:</strong> ${escapeHtml(order.customer?.fullName || '')}</div>
        <div class="row-line"><strong>الموبايل:</strong> <span dir="ltr">${escapeHtml(order.customer?.phone || '')}</span>${backupPhoneHtml}</div>
        <div class="row-line"><strong>العنوان:</strong> ${escapeHtml(order.customer?.governorate || '')} — ${escapeHtml(order.customer?.city || '')}، ${escapeHtml(order.customer?.address || '')}</div>
      </div>
      <div class="info-card">
        <div class="card-title">بيانات الدفع والطلب</div>
        <div class="row-line"><strong>كود الطلب:</strong> <span dir="ltr">${escapeHtml(order.orderCode || '')}</span></div>
        <div class="row-line"><strong>طريقة الدفع:</strong> ${escapeHtml(paymentLabel)}</div>
        <div class="row-line"><strong>حساب التحويل:</strong> <span dir="ltr">${escapeHtml(order.payment?.senderIdentifier || '—')}</span></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          ${isThermal ? '' : '<th class="idx">#</th>'}
          <th>المنتج</th>
          <th class="num">الكمية</th>
          ${isThermal ? '' : '<th class="num">السعر</th>'}
          <th class="num">الإجمالي</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    ${notesHtml}

    <div class="totals-wrap">
      <div class="sum-row">
        <span>المجموع الفرعي</span>
        <strong>${escapeHtml(formatCurrency(subtotal))}</strong>
      </div>
      ${discountRowHtml}
      <div class="sum-row">
        <span>مصاريف الشحن</span>
        <strong>${shippingFee === 0 ? 'مجاني' : escapeHtml(formatCurrency(shippingFee))}</strong>
      </div>
      <div class="sum-total">
        <span>الإجمالي النهائي</span>
        <span class="amount">${escapeHtml(formatCurrency(total))}</span>
      </div>
    </div>

    <div class="footer">
      <div>شكراً لتسوقك من <strong>Piovera</strong> — GO SMOOTH Hair Care</div>
      <div>للتواصل: <span dir="ltr">${escapeHtml(storePhone)}</span> • تتبع الطلب: <span dir="ltr">piovera-cosmatics.vercel.app/track</span></div>
    </div>
  </div>
</body>
</html>`;
}

export function printOrderInvoice(order, options = {}) {
  const html = buildOrderInvoiceHtml(order, options);

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    cleanup();
    const popup = window.open('', '_blank', 'width=860,height=900');
    if (popup) {
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      popup.focus();
      setTimeout(() => popup.print(), 450);
    }
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      cleanup();
    }
  };

  const images = Array.from(doc.images || []);
  if (images.length === 0) {
    window.setTimeout(triggerPrint, 300);
    return;
  }

  let loadedCount = 0;
  let printed = false;
  const finish = () => {
    if (printed) return;
    printed = true;
    window.setTimeout(triggerPrint, 250);
  };

  const onImgDone = () => {
    loadedCount += 1;
    if (loadedCount >= images.length) finish();
  };

  images.forEach((img) => {
    if (img.complete) {
      onImgDone();
    } else {
      img.addEventListener('load', onImgDone, { once: true });
      img.addEventListener('error', onImgDone, { once: true });
    }
  });

  // Safety fallback in case font/image takes too long
  window.setTimeout(finish, 1200);
}
