import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

/**
 * Deterministic 6-digit fallback code for legacy localStorage orders that predate deliveryConfirmationCode.
 */
function deriveLegacyConfirmationCode(seedText = '') {
  const str = String(seedText || 'PV-1001');
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (Math.abs(hash) % 900000) + 100000;
  return String(num);
}

export function generateRandomConfirmationCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function getOrderConfirmationCode(order, { allowFallback = true } = {}) {
  if (!order) return '';
  if (order.deliveryConfirmationCode) {
    return String(order.deliveryConfirmationCode).trim();
  }
  if (!allowFallback) return '';
  return deriveLegacyConfirmationCode(`${order.orderCode || ''}:${order.id || ''}`);
}

export function getOrderBarcodeValue(order, { allowFallback = true } = {}) {
  if (!order) return '';
  if (order.barcodeValue) return String(order.barcodeValue).trim();
  const orderCode = String(order.orderCode || order.id || '').trim().toUpperCase();
  const confirmCode = getOrderConfirmationCode(order, { allowFallback });
  return confirmCode ? `${orderCode}-${confirmCode}` : orderCode;
}

export function getOrderVerifyUrl(order, { allowFallback = true } = {}) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://piovera-cosmatics.vercel.app';
  const orderCode = String(order?.orderCode || '').trim().toUpperCase();
  const confirmCode = getOrderConfirmationCode(order, { allowFallback });
  const params = new URLSearchParams();
  if (orderCode) params.set('code', orderCode);
  if (confirmCode) params.set('verify', confirmCode);
  return `${origin}/track?${params.toString()}`;
}

/**
 * Parses a scanned barcode, QR URL, or manually entered confirmation string.
 * Supports:
 * - "482916"
 * - "PV-1001-482916" | "PV-1001|482916" | "PV-1001:482916" | "INV-PV-1001-482916"
 * - "PV-1001" | "INV-PV-1001"
 * - "https://.../track?code=PV-1001&verify=482916"
 */
export function parseOrderBarcodePayload(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return { orderCode: '', confirmationCode: '', raw: '' };
  }

  // URL format (QR code)
  if (trimmed.includes('://') || trimmed.includes('code=') || trimmed.includes('verify=')) {
    try {
      const normalizedUrl = trimmed.includes('://')
        ? trimmed
        : `https://piovera.local/track?${trimmed.replace(/^\?/, '')}`;
      const url = new URL(normalizedUrl);
      const orderCode = String(url.searchParams.get('code') || '').trim().toUpperCase();
      const confirmationCode = String(
        url.searchParams.get('verify') || url.searchParams.get('token') || ''
      )
        .trim()
        .toUpperCase();
      if (orderCode || confirmationCode) {
        return { orderCode, confirmationCode, raw: trimmed };
      }
    } catch {
      // Fall through to regex parsing
    }
  }

  const upper = trimmed.toUpperCase();

  // Structured barcode: PV-1001-482916, PV-1001|482916, PV-1001:482916, INV-PV-1001-482916
  const structuredMatch = /^(?:INV-)?(PV-\d+)[\-|:\/]([A-Z0-9]{4,16})$/.exec(upper);
  if (structuredMatch) {
    return {
      orderCode: structuredMatch[1],
      confirmationCode: structuredMatch[2],
      raw: trimmed,
    };
  }

  // Plain order code: PV-1001 or INV-PV-1001
  const orderOnlyMatch = /^(?:INV-)?(PV-\d+)$/.exec(upper);
  if (orderOnlyMatch) {
    return {
      orderCode: orderOnlyMatch[1],
      confirmationCode: '',
      raw: trimmed,
    };
  }

  // Plain confirmation code (strip spaces & dashes)
  const cleanCode = upper.replace(/[\s\-]+/g, '');
  return {
    orderCode: '',
    confirmationCode: cleanCode,
    raw: trimmed,
  };
}

/**
 * Synchronously generates a crisp vector Code 128 SVG string using JsBarcode.
 */
export function generateCode128SvgString(
  value,
  {
    height = 50,
    width = 1.6,
    displayValue = true,
    fontSize = 11,
    lineColor = '#0B1622',
    background = '#FFFFFF',
    margin = 8,
  } = {}
) {
  const clean = String(value || '').trim();
  if (!clean || typeof document === 'undefined') return '';

  try {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, clean, {
      format: 'CODE128',
      width,
      height,
      displayValue,
      fontSize,
      font: 'monospace',
      fontOptions: 'bold',
      textMargin: 4,
      lineColor,
      background,
      margin,
    });
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Barcode ${clean}`);
    svg.style.maxWidth = '100%';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    return svg.outerHTML;
  } catch {
    return '';
  }
}

/**
 * Synchronously generates a crisp vector QR Code SVG string using qrcode's low-level matrix creator.
 */
export function generateQrSvgString(
  text,
  { size = 86, darkColor = '#0B1622', lightColor = '#FFFFFF', margin = 2 } = {}
) {
  const clean = String(text || '').trim();
  if (!clean) return '';

  try {
    const qr = QRCode.create(clean, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const data = qr.modules.data;
    const total = count + margin * 2;

    let pathData = '';
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (data[row * count + col]) {
          pathData += `M${col + margin},${row + margin}h1v1h-1z`;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges" role="img" aria-label="Order QR Code"><rect width="${total}" height="${total}" fill="${lightColor}" rx="1.5"/><path d="${pathData}" fill="${darkColor}"/></svg>`;
  } catch {
    return '';
  }
}
