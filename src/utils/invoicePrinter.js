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

function getStatusColors(status) {
  switch (status) {
    case 'approved':
    case 'delivered':
      return { bg: '#ECFDF5', text: '#0F766E', border: '#A7F3D0' };
    case 'shipped':
      return { bg: '#E6F7FC', text: '#007CA3', border: '#B6E6F6' };
    case 'rejected':
      return { bg: '#FFF1F2', text: '#BE123C', border: '#FECDD3' };
    default:
      return { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' };
  }
}

export function buildOrderInvoiceHtml(order, { storePhone = '01020255375', format = 'a4' } = {}) {
  const isThermal = format === 'thermal';
  const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
  const statusColors = getStatusColors(order.status);
  const paymentLabel = order.payment?.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash';
  const isPaid = ['approved', 'shipped', 'delivered'].includes(order.status);
  const logoUrl = resolveLogoAbsoluteUrl();
  const invoiceNumber = `INV-${order.orderCode || order.id}`;
  const createdAtLabel = formatDateTime(order.createdAt);
  const items = Array.isArray(order.items) ? order.items : [];
  const totalPieces = items.reduce((acc, it) => acc + (Number(it.quantity) || 1), 0);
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
            <td class="t-name">${escapeHtml(item.name)}</td>
            <td class="t-num">${qty}</td>
            <td class="t-num t-bold">${escapeHtml(formatCurrency(lineTotal))}</td>
          </tr>
        `;
      }

      return `
        <tr>
          <td class="c-idx">${String(idx + 1).padStart(2, '0')}</td>
          <td class="c-name">
            <div class="item-title">${escapeHtml(item.name)}</div>
          </td>
          <td class="c-num">${qty}</td>
          <td class="c-num c-muted">${escapeHtml(formatCurrency(unitPrice))}</td>
          <td class="c-num c-strong">${escapeHtml(formatCurrency(lineTotal))}</td>
        </tr>
      `;
    })
    .join('');

  const backupPhoneHtml = order.customer?.backupPhone
    ? ` <span class="muted" dir="ltr">• ${escapeHtml(order.customer.backupPhone)}</span>`
    : '';

  if (isThermal) {
    return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>إيصال ${escapeHtml(order.orderCode || '')} — Piovera</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: 80mm auto; margin: 3mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      width: 74mm;
      margin: 0 auto;
      padding: 4px 2px;
      font-family: "Cairo", "Segoe UI", Tahoma, Arial, sans-serif;
      color: #0B1622;
      font-size: 11px;
      line-height: 1.5;
      background: #ffffff;
    }
    .center { text-align: center; }
    .logo { height: 40px; width: auto; object-fit: contain; display: block; margin: 0 auto 4px; }
    .brand-tag { font-size: 9.5px; letter-spacing: 0.14em; color: #475569; font-weight: 700; }
    .divider { border: 0; border-top: 1px dashed #94A3B8; margin: 8px 0; }
    .divider-solid { border: 0; border-top: 1.5px solid #0B1622; margin: 8px 0; }
    .meta-row { display: flex; justify-content: space-between; gap: 6px; font-size: 10.5px; margin: 2px 0; }
    .section-lbl { font-size: 10px; font-weight: 800; color: #007CA3; margin-bottom: 3px; }
    .addr { font-size: 10.5px; color: #1E293B; }
    table { width: 100%; border-collapse: collapse; margin: 4px 0; }
    th { font-size: 10px; font-weight: 800; text-align: right; padding: 4px 2px; border-bottom: 1px solid #0B1622; }
    td { padding: 5px 2px; border-bottom: 1px dotted #CBD5E1; vertical-align: top; }
    .t-num { text-align: center; white-space: nowrap; }
    .t-bold { font-weight: 800; }
    .t-name { font-weight: 700; padding-left: 4px; }
    .sum-row { display: flex; justify-content: space-between; padding: 2px 0; font-size: 11px; }
    .grand { display: flex; justify-content: space-between; padding: 6px 0 2px; font-size: 14px; font-weight: 800; border-top: 1.5px solid #0B1622; margin-top: 4px; }
    .note-box { background: #F8FCFE; border: 1px dashed #94A3B8; padding: 5px 6px; font-size: 10px; margin-top: 6px; border-radius: 4px; }
    .foot { margin-top: 10px; text-align: center; font-size: 9.5px; color: #475569; }
  </style>
</head>
<body>
  <div class="center">
    <img class="logo" src="${escapeHtml(logoUrl)}" alt="Piovera" />
    <div class="brand-tag">GO SMOOTH HAIR CARE</div>
    <div style="font-size:10px;color:#475569;" dir="ltr">${escapeHtml(storePhone)}</div>
  </div>

  <hr class="divider-solid" />

  <div class="meta-row"><span>رقم الفاتورة</span><strong dir="ltr">${escapeHtml(invoiceNumber)}</strong></div>
  <div class="meta-row"><span>التاريخ</span><span>${escapeHtml(createdAtLabel)}</span></div>
  <div class="meta-row"><span>الدفع</span><strong>${escapeHtml(paymentLabel)} (${isPaid ? 'مدفوع' : 'قيد المراجعة'})</strong></div>

  <hr class="divider" />

  <div class="section-lbl">بيانات العميلة والتوصيل</div>
  <div class="addr"><strong>${escapeHtml(order.customer?.fullName || '')}</strong></div>
  <div class="addr" dir="ltr" style="text-align:right;">${escapeHtml(order.customer?.phone || '')}${backupPhoneHtml}</div>
  <div class="addr">${escapeHtml(order.customer?.governorate || '')} — ${escapeHtml(order.customer?.city || '')}، ${escapeHtml(order.customer?.address || '')}</div>
  ${order.customer?.notes ? `<div class="note-box"><strong>ملاحظة:</strong> ${escapeHtml(order.customer.notes)}</div>` : ''}

  <hr class="divider" />

  <table>
    <thead>
      <tr>
        <th>المنتج</th>
        <th class="t-num">الكمية</th>
        <th class="t-num">الإجمالي</th>
      </tr>
    </thead>
    <tbody>
      ${itemRowsHtml}
    </tbody>
  </table>

  <div class="sum-row"><span>المجموع الفرعي (${totalPieces} قطعة)</span><span>${escapeHtml(formatCurrency(subtotal))}</span></div>
  ${discount > 0 ? `<div class="sum-row"><span>الخصم ${order.couponCode ? `(${escapeHtml(order.couponCode)})` : ''}</span><span>- ${escapeHtml(formatCurrency(discount))}</span></div>` : ''}
  <div class="sum-row"><span>الشحن</span><span>${shippingFee === 0 ? 'مجاني' : escapeHtml(formatCurrency(shippingFee))}</span></div>
  <div class="grand"><span>الإجمالي</span><span>${escapeHtml(formatCurrency(total))}</span></div>

  <hr class="divider" />
  <div class="foot">
    <div>شكراً لاختيارك <strong>Piovera</strong></div>
    <div dir="ltr">piovera-cosmatics.vercel.app/track</div>
  </div>
</body>
</html>`;
  }

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>فاتورة ${escapeHtml(order.orderCode || '')} — Piovera</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 10mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      font-family: "Cairo", "Segoe UI", Tahoma, Arial, sans-serif;
      color: #0B1622;
      background: #ffffff;
      margin: 0;
      padding: 0;
      font-size: 13px;
      line-height: 1.6;
    }
    .page {
      max-width: 790px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #E2EFF6;
    }
    .accent-bar {
      height: 5px;
      background: linear-gradient(90deg, #008BB8 0%, #00B2E3 55%, #38C6F0 100%);
    }
    .inner { padding: 28px 34px 26px; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding-bottom: 22px;
      border-bottom: 1px solid #E5F0F6;
    }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand img { height: 66px; width: auto; object-fit: contain; }
    .brand-name { font-size: 17px; font-weight: 800; color: #0B1622; letter-spacing: 0.02em; }
    .brand-tag { font-size: 10.5px; font-weight: 700; letter-spacing: 0.14em; color: #008BB8; text-transform: uppercase; margin-top: 1px; }
    .brand-contact { font-size: 11.5px; color: #64748B; margin-top: 3px; }
    .inv-head { text-align: left; }
    .inv-kicker { font-size: 10px; font-weight: 800; letter-spacing: 0.2em; color: #00B2E3; text-transform: uppercase; }
    .inv-title { font-size: 22px; font-weight: 800; color: #0B1622; margin: 0; line-height: 1.25; }
    .inv-num { font-size: 13px; font-weight: 800; color: #007CA3; direction: ltr; display: inline-block; margin-top: 2px; }
    .inv-date { font-size: 11.5px; color: #64748B; margin-top: 2px; }
    .status-badge {
      display: inline-block;
      margin-top: 7px;
      padding: 3px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      background: ${statusColors.bg};
      color: ${statusColors.text};
      border: 1px solid ${statusColors.border};
    }

    .meta-strip {
      display: grid;
      grid-template-columns: 1.45fr 1fr;
      gap: 24px;
      margin: 22px 0;
      padding: 18px 20px;
      background: #F8FCFE;
      border: 1px solid #E5F0F6;
      border-radius: 14px;
    }
    .meta-col + .meta-col {
      border-right: 1px solid #DCEBF2;
      padding-right: 22px;
    }
    .meta-label {
      font-size: 11px;
      font-weight: 800;
      color: #008BB8;
      margin-bottom: 8px;
      letter-spacing: 0.02em;
    }
    .cust-name { font-size: 15px; font-weight: 800; color: #0B1622; margin-bottom: 4px; }
    .meta-line { font-size: 12.5px; color: #334155; margin: 3px 0; }
    .meta-line strong { color: #0B1622; }
    .muted { color: #64748B; }
    .kv { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; margin: 5px 0; color: #475569; }
    .kv strong { color: #0B1622; font-weight: 700; }

    table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    thead tr {
      background: #F1F8FC;
      border-top: 1px solid #DCEBF2;
      border-bottom: 2px solid #00B2E3;
    }
    th {
      padding: 11px 12px;
      font-size: 11.5px;
      font-weight: 800;
      color: #0F3D5E;
      text-align: right;
    }
    td {
      padding: 12px 12px;
      border-bottom: 1px solid #EDF5F9;
      font-size: 12.5px;
      vertical-align: middle;
    }
    .c-idx { width: 42px; text-align: center; color: #94A3B8; font-weight: 700; font-size: 11.5px; }
    .c-num, th.c-num { text-align: center; white-space: nowrap; }
    .item-title { font-weight: 700; color: #0B1622; }
    .c-muted { color: #475569; }
    .c-strong { font-weight: 800; color: #0B1622; }

    .bottom-grid {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 24px;
      margin-top: 22px;
      align-items: start;
    }
    .notes-panel {
      background: #FAFDFE;
      border: 1px solid #E5F0F6;
      border-radius: 12px;
      padding: 14px 16px;
      font-size: 12px;
      color: #475569;
    }
    .notes-panel strong { color: #0B1622; display: block; margin-bottom: 4px; font-size: 11.5px; }
    .order-tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 10px;
      padding: 6px 12px;
      border-radius: 10px;
      background: #F1F8FC;
      border: 1px dashed #94D6EC;
      font-size: 11.5px;
      color: #0F3D5E;
      font-weight: 700;
    }
    .totals {
      border-top: 1px solid #E5F0F6;
      padding-top: 6px;
    }
    .t-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 7px 6px;
      font-size: 12.5px;
      color: #475569;
      border-bottom: 1px solid #F1F7FA;
    }
    .t-row strong { color: #0B1622; font-weight: 700; }
    .t-row.discount { color: #0F766E; font-weight: 700; }
    .t-row.discount strong { color: #0F766E; }
    .t-grand {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 10px;
      padding: 13px 16px;
      border-radius: 12px;
      background: #EBF8FD;
      border: 1.5px solid #9ADDF2;
    }
    .t-grand .lbl { font-size: 13.5px; font-weight: 800; color: #0B1622; }
    .t-grand .val { font-size: 18px; font-weight: 800; color: #007CA3; }

    .footer {
      margin-top: 28px;
      padding-top: 14px;
      border-top: 1px solid #E5F0F6;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: 11px;
      color: #64748B;
    }
    .footer strong { color: #0B1622; }
    @media print {
      .page { border: none; border-radius: 0; max-width: none; }
      .inner { padding: 18px 8px 10px; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="accent-bar"></div>
    <div class="inner">
      <div class="header">
        <div class="brand">
          <img src="${escapeHtml(logoUrl)}" alt="Piovera" />
          <div>
            <div class="brand-name">Piovera Cosmatics</div>
            <div class="brand-tag">GO SMOOTH • HAIR CARE</div>
            <div class="brand-contact">خدمة العملاء: <span dir="ltr">${escapeHtml(storePhone)}</span> • <span dir="ltr">piovera-cosmatics.vercel.app</span></div>
          </div>
        </div>

        <div class="inv-head">
          <div class="inv-kicker">SALES INVOICE</div>
          <h1 class="inv-title">فاتورة مبيعات</h1>
          <div class="inv-num">${escapeHtml(invoiceNumber)}</div>
          <div class="inv-date">${escapeHtml(createdAtLabel)}</div>
          <div class="status-badge">${escapeHtml(statusMeta.shortLabel)}</div>
        </div>
      </div>

      <div class="meta-strip">
        <div class="meta-col">
          <div class="meta-label">بيانات العميلة والتوصيل</div>
          <div class="cust-name">${escapeHtml(order.customer?.fullName || '')}</div>
          <div class="meta-line">الموبايل: <strong dir="ltr">${escapeHtml(order.customer?.phone || '')}</strong>${backupPhoneHtml}</div>
          <div class="meta-line">العنوان: <strong>${escapeHtml(order.customer?.governorate || '')}</strong> — ${escapeHtml(order.customer?.city || '')}، ${escapeHtml(order.customer?.address || '')}</div>
        </div>
        <div class="meta-col">
          <div class="meta-label">ملخص الدفع والطلب</div>
          <div class="kv"><span>رقم الطلب</span><strong dir="ltr">${escapeHtml(order.orderCode || '')}</strong></div>
          <div class="kv"><span>طريقة الدفع</span><strong>${escapeHtml(paymentLabel)}</strong></div>
          <div class="kv"><span>حالة الدفع</span><strong>${isPaid ? 'تم التحقق' : 'قيد المراجعة'}</strong></div>
          <div class="kv"><span>حساب التحويل</span><strong dir="ltr">${escapeHtml(order.payment?.senderIdentifier || '—')}</strong></div>
          <div class="kv"><span>عدد القطع</span><strong>${totalPieces}</strong></div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th class="c-idx">#</th>
            <th>المنتج / الباقة</th>
            <th class="c-num">الكمية</th>
            <th class="c-num">سعر الوحدة</th>
            <th class="c-num">الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          ${itemRowsHtml}
        </tbody>
      </table>

      <div class="bottom-grid">
        <div>
          <div class="notes-panel">
            ${
              order.customer?.notes
                ? `<strong>ملاحظات الشحن والتوصيل</strong><div style="margin-bottom:8px;">${escapeHtml(order.customer.notes)}</div>`
                : `<strong>شكراً لاختيارك Piovera</strong><div>نضمن جودة جميع منتجات GO SMOOTH وتغليفها بعناية قبل الشحن.</div>`
            }
            <div class="order-tag">
              <span>كود التتبع:</span>
              <span dir="ltr">${escapeHtml(order.orderCode || '')}</span>
            </div>
          </div>
        </div>

        <div class="totals">
          <div class="t-row">
            <span>المجموع الفرعي</span>
            <strong>${escapeHtml(formatCurrency(subtotal))}</strong>
          </div>
          ${
            discount > 0
              ? `<div class="t-row discount">
                   <span>الخصم ${order.couponCode ? `(${escapeHtml(order.couponCode)})` : ''}</span>
                   <strong>- ${escapeHtml(formatCurrency(discount))}</strong>
                 </div>`
              : ''
          }
          <div class="t-row">
            <span>مصاريف الشحن</span>
            <strong>${shippingFee === 0 ? 'مجاني' : escapeHtml(formatCurrency(shippingFee))}</strong>
          </div>
          <div class="t-grand">
            <span class="lbl">الإجمالي النهائي</span>
            <span class="val">${escapeHtml(formatCurrency(total))}</span>
          </div>
        </div>
      </div>

      <div class="footer">
        <div><strong>Piovera Cosmatics</strong> — GO SMOOTH Hair Care</div>
        <div>تتبع الطلب: <span dir="ltr">piovera-cosmatics.vercel.app/track</span></div>
      </div>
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

  window.setTimeout(finish, 1200);
}
