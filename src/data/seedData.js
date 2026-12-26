// Mock receipt SVGs encoded as data URIs so Admin receipt preview & zoom work immediately out of the box.
const createMockReceiptSvg = ({ provider, amount, sender, receiver, refCode, date }) => {
  const accent = provider === 'instapay' ? '#5E3B8C' : '#C81E1E';
  const title = provider === 'instapay' ? 'InstaPay â€” ØªØ£ÙƒÙŠØ¯ ØªØ­ÙˆÙŠÙ„ Ù†Ø§Ø¬Ø­' : 'Vodafone Cash â€” Ø¥ÙŠØµØ§Ù„ ØªØ­ÙˆÙŠÙ„';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="720" viewBox="0 0 520 720">
    <rect width="520" height="720" rx="28" fill="#F6FAFD"/>
    <rect x="0" y="0" width="520" height="140" rx="28" fill="${accent}"/>
    <rect x="0" y="110" width="520" height="30" fill="${accent}"/>
    <circle cx="260" cy="70" r="30" fill="rgba(255,255,255,0.18)"/>
    <path d="M247 70 L257 80 L275 60" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="260" y="122" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="20" font-weight="bold">${title}</text>
    <rect x="34" y="170" width="452" height="115" rx="18" fill="#FFFFFF" stroke="#E8E1D8" stroke-width="2"/>
    <text x="260" y="206" text-anchor="middle" fill="#64748B" font-family="Arial, sans-serif" font-size="16">Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…Ø­ÙˆÙ‘Ù„</text>
    <text x="260" y="256" text-anchor="middle" fill="#111111" font-family="Arial, sans-serif" font-size="40" font-weight="bold">${amount} EGP</text>
    <rect x="34" y="310" width="452" height="310" rx="18" fill="#FFFFFF" stroke="#E8E1D8" stroke-width="2"/>
    <text x="454" y="356" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">Ù…Ù† Ø§Ù„Ø­Ø³Ø§Ø¨ / Ø§Ù„Ø±Ù‚Ù…</text>
    <text x="66" y="356" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${sender}</text>
    <line x1="56" y1="382" x2="464" y2="382" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="422" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">Ø¥Ù„Ù‰ Ø§Ù„Ù…Ø³ØªÙ„Ù…</text>
    <text x="66" y="422" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${receiver}</text>
    <line x1="56" y1="448" x2="464" y2="448" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="488" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">Ø±Ù‚Ù… Ø§Ù„Ø¹Ù…Ù„ÙŠØ© Ø§Ù„Ù…Ø±Ø¬Ø¹ÙŠ</text>
    <text x="66" y="488" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${refCode}</text>
    <line x1="56" y1="514" x2="464" y2="514" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="554" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">Ø§Ù„ØªØ§Ø±ÙŠØ® ÙˆØ§Ù„ÙˆÙ‚Øª</text>
    <text x="66" y="554" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="15">${date}</text>
    <rect x="165" y="576" width="190" height="30" rx="15" fill="#E9EFE8"/>
    <text x="260" y="596" text-anchor="middle" fill="#166534" font-family="Arial, sans-serif" font-size="14" font-weight="bold">ØªÙ…Øª Ø§Ù„Ø¹Ù…Ù„ÙŠØ© Ø¨Ù†Ø¬Ø§Ø­ âœ“</text>
    <text x="260" y="672" text-anchor="middle" fill="#94A3B8" font-family="Arial, sans-serif" font-size="13">Sample Receipt Preview â€” PIOVERA Maison de Soin</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const SEED_CATEGORIES = [
  {
    id: 'cat-cleanse',
    name: 'ØªÙ†Ø¸ÙŠÙ ÙˆØªØºØ°ÙŠØ©',
    slug: 'cleanse',
    description: 'ØªÙ†Ø¸ÙŠÙ Ø¹Ù…ÙŠÙ‚ ÙˆÙ„Ø·ÙŠÙ Ù„Ù„Ø´Ø¹Ø± ÙˆÙØ±ÙˆØ© Ø§Ù„Ø±Ø£Ø³ Ù…Ø¹ ØªØºØ°ÙŠØ© ÙÙˆØ±ÙŠØ©.',
    order: 1,
    visible: true,
  },
  {
    id: 'cat-hydration',
    name: 'ØªØ±Ø·ÙŠØ¨ Ø¹Ù…ÙŠÙ‚',
    slug: 'hydration',
    description: 'ØªØ±Ø·ÙŠØ¨ Ù…ÙƒØ«Ù ÙŠØ¹ÙŠØ¯ Ø§Ù„Ø­ÙŠÙˆÙŠØ© ÙˆØ§Ù„Ù†Ø¹ÙˆÙ…Ø© Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„ØªØ§Ù„Ù.',
    order: 2,
    visible: true,
  },
  {
    id: 'cat-repair',
    name: 'Ø¥ØµÙ„Ø§Ø­ ÙˆØªØ±Ù…ÙŠÙ…',
    slug: 'repair',
    description: 'Ø¹Ù„Ø§Ø¬ Ù…ÙƒØ«Ù Ù„Ù„Ø´Ø¹Ø± Ø§Ù„ØªØ§Ù„Ù ÙˆØ§Ù„Ù…ØªÙ‚ØµÙ Ù…Ù† Ø§Ù„Ø¬Ø°ÙˆØ± Ø­ØªÙ‰ Ø§Ù„Ø£Ø·Ø±Ø§Ù.',
    order: 3,
    visible: true,
  },
  {
    id: 'cat-shine',
    name: 'Ù„Ù…Ø¹Ø§Ù† ÙˆØ­Ù…Ø§ÙŠØ©',
    slug: 'shine',
    description: 'Ù„Ù…Ø¹Ø§Ù† Ø·Ø¨ÙŠØ¹ÙŠ ÙˆØ­Ù…Ø§ÙŠØ© Ù…ØªÙƒØ§Ù…Ù„Ø© Ù„Ø£Ø·Ø±Ø§Ù Ø§Ù„Ø´Ø¹Ø± Ù…Ù† Ø§Ù„ØªÙ‚ØµÙ ÙˆØ§Ù„Ø­Ø±Ø§Ø±Ø©.',
    order: 4,
    visible: true,
  },
];

export const SEED_PRODUCTS = [
  {
    id: 'prod-shampoo',
    name: 'Ø´Ø§Ù…Ø¨Ùˆ Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH â€¢ Hair Shampoo',
    categoryId: 'cat-cleanse',
    shortDescription: 'ØªÙ†Ø¸ÙŠÙ Ø¹Ù…ÙŠÙ‚ ÙˆØªØºØ°ÙŠØ© ÙˆØ¥ØµÙ„Ø§Ø­ Ù„Ù„Ø´Ø¹Ø± Ø¨Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ Ø§Ù„ÙØ§Ø®Ø± â€” Ù…Ù†Ø§Ø³Ø¨ Ù„Ø¬Ù…ÙŠØ¹ Ø£Ù†ÙˆØ§Ø¹ Ø§Ù„Ø´Ø¹Ø±.',
    fullDescription:
      'Ø´Ø§Ù…Ø¨Ùˆ Piovera GO SMOOTH Ø¨Ø­Ø¬Ù… Ø¹Ø§Ø¦Ù„ÙŠ 500 Ù…Ù„ØŒ Ù…ØµÙ…Ù… Ø¨ØªØ±ÙƒÙŠØ¨Ø© Nourishing & Repair Care Ù„ØªÙ†Ø¸ÙŠÙ ÙØ±ÙˆØ© Ø§Ù„Ø±Ø£Ø³ ÙˆØ§Ù„Ø´Ø¹Ø± Ø¨Ø¹Ù…Ù‚ ÙˆÙ„Ø·Ù Ø¯ÙˆÙ† ØªØ¬ÙÙŠÙØŒ Ù…Ø¹ ØªØºØ°ÙŠØ© Ù…ÙƒØ«ÙØ© ÙˆÙ„Ù…Ø³Ø© Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ (White Musk Fragrance) Ø§Ù„ØªÙŠ ØªØ¯ÙˆÙ… Ø·ÙˆÙŠÙ„Ø§Ù‹.',
    price: 360,
    oldPrice: 440,
    stock: 32,
    size: '500 Ù…Ù„',
    hairType: 'Ø¬Ù…ÙŠØ¹ Ø£Ù†ÙˆØ§Ø¹ Ø§Ù„Ø´Ø¹Ø± (All Hair Types) â€” Ù…Ø«Ø§Ù„ÙŠ Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„ØªØ§Ù„Ù',
    ingredients: [
      'ØªØ±ÙƒÙŠØ¨Ø© Nourishing & Repair Care Ù„Ù„ØªØºØ°ÙŠØ© ÙˆØ§Ù„Ø¥ØµÙ„Ø§Ø­',
      'Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ Ø§Ù„ÙØ§Ø®Ø± (White Musk Fragrance)',
      'Ø¹Ù†Ø§ØµØ± ØªØ±Ø·ÙŠØ¨ Ù„Ø·ÙŠÙØ© ØªØ­Ø§ÙØ¸ Ø¹Ù„Ù‰ Ù†Ø¹ÙˆÙ…Ø© Ø§Ù„Ø´Ø¹Ø±Ø©',
      'Ø®Ø§Ù„Ù Ù…Ù† Ø§Ù„Ø³Ù„ÙØ§Øª Ø§Ù„Ù‚Ø§Ø³ÙŠØ© ÙˆØ§Ù„Ø¨Ø§Ø±Ø§Ø¨ÙŠÙ†',
    ],
    usage: [
      'Ø¨Ù„Ù‘Ù„ÙŠ Ø§Ù„Ø´Ø¹Ø± Ø¬ÙŠØ¯Ø§Ù‹ Ø¨Ø§Ù„Ù…Ø§Ø¡ Ø§Ù„ÙØ§ØªØ±.',
      'Ø¶Ø¹ÙŠ ÙƒÙ…ÙŠØ© Ù…Ù†Ø§Ø³Ø¨Ø© ÙˆØ¯Ù„ÙƒÙŠ ÙØ±ÙˆØ© Ø§Ù„Ø±Ø£Ø³ ÙˆØ§Ù„Ø´Ø¹Ø± Ø¨Ù„Ø·Ù Ù„Ù…Ø¯Ø© Ø¯Ù‚ÙŠÙ‚ØªÙŠÙ†.',
      'Ø§Ø´Ø·ÙÙŠ Ø¬ÙŠØ¯Ø§Ù‹ Ø¨Ø§Ù„Ù…Ø§Ø¡ Ø«Ù… Ø§ØªØ¨Ø¹ÙŠÙ‡ Ø¨Ø¨Ù„Ø³Ù… Ø£Ùˆ Ø­Ù…Ø§Ù… ÙƒØ±ÙŠÙ… GO SMOOTH.',
    ],
    image: '/images/gosmooth-shampoo.jpg',
    gallery: ['/images/gosmooth-shampoo.jpg', '/images/gosmooth-collection.jpg'],
    badge: '500 Ù…Ù„ â€¢ Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 168,
  },
  {
    id: 'prod-conditioner',
    name: 'Ø¨Ù„Ø³Ù… Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH â€¢ Hair Conditioner',
    categoryId: 'cat-hydration',
    shortDescription: 'ØªØ±Ø·ÙŠØ¨ Ø¹Ù…ÙŠÙ‚ ÙˆØªØ±Ù…ÙŠÙ… Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„ØªØ§Ù„Ù ÙˆÙ„ÙˆÙ† Ø£ÙƒØ«Ø± Ø­ÙŠÙˆÙŠØ© â€” Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶.',
    fullDescription:
      'Ø¨Ù„Ø³Ù… Piovera GO SMOOTH (500 Ù…Ù„) Ø¨ØªØ±ÙƒÙŠØ¨Ø© Deep Hydration & Hair Repair Ø§Ù„ØªÙŠ ØªØ¹ØªÙ†ÙŠ Ø¨Ø§Ù„Ø´Ø¹Ø± Ù…Ù† Ø§Ù„Ø¬Ø°ÙˆØ± Ø­ØªÙ‰ Ø§Ù„Ø£Ø·Ø±Ø§Ù. ÙŠÙÙƒ Ø§Ù„ØªØ´Ø§Ø¨Ùƒ ÙÙˆØ±Ø§Ù‹ØŒ ÙŠÙ…Ù†Ø­ ØªØ±Ø·ÙŠØ¨Ø§Ù‹ Ø¹Ù…ÙŠÙ‚Ø§Ù‹ØŒ ÙˆÙŠØ¹ÙŠØ¯ Ø§Ù„Ù…Ø±ÙˆÙ†Ø© ÙˆØ§Ù„Ø­ÙŠÙˆÙŠØ© Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„Ù…Ø¬Ù‡Ø¯ Ø¨Ø¹Ø¨ÙŠØ± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶.',
    price: 380,
    oldPrice: 460,
    stock: 27,
    size: '500 Ù…Ù„',
    hairType: 'Ø¬Ù…ÙŠØ¹ Ø£Ù†ÙˆØ§Ø¹ Ø§Ù„Ø´Ø¹Ø± â€” Ø®Ø§ØµØ© Ø§Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„ØªØ§Ù„Ù (Dry & Damaged Hair)',
    ingredients: [
      'Ù…Ø±ÙƒÙ‘Ø¨ Ø§Ù„ØªØ±Ø·ÙŠØ¨ Ø§Ù„Ø¹Ù…ÙŠÙ‚ (Deep Hydration Complex)',
      'Ø¹Ù†Ø§ØµØ± ØªØ±Ù…ÙŠÙ… ÙˆØ¥ØµÙ„Ø§Ø­ Ø£Ù„ÙŠØ§Ù Ø§Ù„Ø´Ø¹Ø± Ø§Ù„ØªØ§Ù„Ù',
      'Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ (White Musk Fragrance)',
      'Ù…ÙƒÙˆÙ‘Ù†Ø§Øª Ù…Ù†Ø¹Ù…Ù‘Ø© ØªÙ…Ù†Ø¹ Ø§Ù„ØªØ´Ø§Ø¨Ùƒ ÙˆØ§Ù„Ù‡ÙŠØ´Ø§Ù†',
    ],
    usage: [
      'Ø¨Ø¹Ø¯ ØºØ³Ù„ Ø§Ù„Ø´Ø¹Ø± Ø¨Ø´Ø§Ù…Ø¨Ùˆ GO SMOOTHØŒ ÙˆØ²Ø¹ÙŠ Ø§Ù„Ø¨Ù„Ø³Ù… Ø¹Ù„Ù‰ Ù…Ù†ØªØµÙ Ø§Ù„Ø´Ø¹Ø± ÙˆØ§Ù„Ø£Ø·Ø±Ø§Ù.',
      'Ø§ØªØ±ÙƒÙŠÙ‡ Ù…Ù† 3 Ø¥Ù„Ù‰ 5 Ø¯Ù‚Ø§Ø¦Ù‚ Ù„ÙŠØªØºÙ„ØºÙ„ Ø§Ù„ØªØ±Ø·ÙŠØ¨ Ø¯Ø§Ø®Ù„ Ø§Ù„Ø´Ø¹Ø±Ø©.',
      'Ø§Ø´Ø·ÙÙŠ Ø¬ÙŠØ¯Ø§Ù‹ Ø¨Ø§Ù„Ù…Ø§Ø¡ Ø§Ù„ÙØ§ØªØ± Ù„Ù„Ø­ØµÙˆÙ„ Ø¹Ù„Ù‰ Ù†Ø¹ÙˆÙ…Ø© ÙÙˆØ±ÙŠØ©.',
    ],
    image: '/images/gosmooth-conditioner.jpg',
    gallery: ['/images/gosmooth-conditioner.jpg', '/images/gosmooth-collection.jpg'],
    badge: 'ØªØ±Ø·ÙŠØ¨ Ø¹Ù…ÙŠÙ‚',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 145,
  },
  {
    id: 'prod-mask',
    name: 'Ø­Ù…Ø§Ù… ÙƒØ±ÙŠÙ… ÙˆÙ…Ø§Ø³Ùƒ Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH â€¢ Hair Treatment Mask',
    categoryId: 'cat-repair',
    shortDescription: 'Ø¥ØµÙ„Ø§Ø­ Ù…ÙƒØ«Ù ÙˆØªØºØ°ÙŠØ© Ø¹Ù…ÙŠÙ‚Ø© Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„ØªØ§Ù„Ù Ù…Ø¹ Ù†Ø¹ÙˆÙ…Ø© ÙˆÙ„Ù…Ø¹Ø§Ù† ÙÙˆØ±ÙŠ.',
    fullDescription:
      'Ø­Ù…Ø§Ù… ÙƒØ±ÙŠÙ… Piovera GO SMOOTH Hair Treatment Mask (500 Ù…Ù„) Ø¨Ù‚ÙˆØ§Ù… ÙƒØ±ÙŠÙ…ÙŠ ØºÙ†ÙŠ ÙŠÙ…Ù†Ø­ Deep Nourishment Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„ØªØ§Ù„Ù. ÙŠØ±Ù…Ù‘Ù… Ø§Ù„Ø£Ù„ÙŠØ§Ù Ø§Ù„Ù…ØªØ¶Ø±Ø±Ø©ØŒ ÙŠÙ‚Ù„Ù„ Ø§Ù„Ù‡ÙŠØ´Ø§Ù†ØŒ ÙˆÙŠØ¹ÙŠØ¯ Ø§Ù„Ø§Ù†Ø³ÙŠØ§Ø¨ÙŠØ© ÙˆØ§Ù„Ù„Ù…Ø¹Ø§Ù† Ø§Ù„Ø­Ø±ÙŠØ±ÙŠ Ù…Ù† Ø£ÙˆÙ„ Ø¬Ù„Ø³Ø©.',
    price: 440,
    oldPrice: 540,
    stock: 21,
    size: '500 Ù…Ù„',
    hairType: 'Ø§Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§ÙØŒ Ø§Ù„ØªØ§Ù„ÙØŒ ÙˆØ§Ù„Ù…ØµØ¨ÙˆØº (Damaged & Dry Hair)',
    ingredients: [
      'Ù…Ø±ÙƒÙ‘Ø¨ Ø§Ù„ØªØºØ°ÙŠØ© Ø§Ù„Ø¹Ù…ÙŠÙ‚Ø© (Deep Nourishment Formula)',
      'Ø¹ÙˆØ§Ù…Ù„ ØªØ±Ù…ÙŠÙ… ÙˆØ¥ØµÙ„Ø§Ø­ Ø§Ù„ØªÙ„Ù ÙˆØ§Ù„ØªÙ‚ØµÙ',
      'Ø²Ø¨Ø¯Ø© ÙˆØ²ÙŠÙˆØª Ù†Ø¨Ø§ØªÙŠØ© Ù…Ø±Ø·Ø¨Ø© ÙØ§Ø¦Ù‚Ø© Ø§Ù„Ù†Ø¹ÙˆÙ…Ø©',
      'Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ Ø§Ù„ÙØ§Ø®Ø±',
    ],
    usage: [
      'ÙŠÙÙˆØ¶Ø¹ Ø¹Ù„Ù‰ Ø´Ø¹Ø± Ù†Ø¸ÙŠÙ ÙˆØ±Ø·Ø¨ Ø¨Ø¹Ø¯ Ø§Ù„Ø´Ø§Ù…Ø¨Ùˆ Ù…Ù† Ø§Ù„Ù…Ù†ØªØµÙ Ø­ØªÙ‰ Ø§Ù„Ø£Ø·Ø±Ø§Ù.',
      'ÙŠÙØªØ±Ùƒ Ù„Ù…Ø¯Ø© 10 Ø¥Ù„Ù‰ 15 Ø¯Ù‚ÙŠÙ‚Ø© Ù„ØªØºØ°ÙŠØ© ÙˆØ¥ØµÙ„Ø§Ø­ Ø¹Ù…ÙŠÙ‚.',
      'ÙŠÙØ´Ø·Ù Ø¬ÙŠØ¯Ø§Ù‹ Ø¨Ø§Ù„Ù…Ø§Ø¡ Ø§Ù„ÙØ§ØªØ±ØŒ ÙˆÙŠÙØ³ØªØ®Ø¯Ù… Ù…Ø±Ø© Ø¥Ù„Ù‰ Ù…Ø±ØªÙŠÙ† Ø£Ø³Ø¨ÙˆØ¹ÙŠØ§Ù‹.',
    ],
    image: '/images/gosmooth-mask.jpg',
    gallery: ['/images/gosmooth-mask.jpg', '/images/gosmooth-collection.jpg'],
    badge: 'Ø¥ØµÙ„Ø§Ø­ Ù…ÙƒØ«Ù',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 192,
  },
  {
    id: 'prod-serum',
    name: 'Ø³ÙŠØ±ÙˆÙ… Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH â€¢ Hair Serum',
    categoryId: 'cat-shine',
    shortDescription: 'Ù„Ù…Ø¹Ø§Ù† Ø·Ø¨ÙŠØ¹ÙŠ ÙˆØªÙ‚Ù„ÙŠÙ„ Ø§Ù„ØªÙ‚ØµÙ ÙˆØ­Ù…Ø§ÙŠØ© Ø£Ø·Ø±Ø§Ù Ø§Ù„Ø´Ø¹Ø± Ù…Ø¹ ØªØºØ°ÙŠØ© Ù…ÙƒØ«ÙØ© Ø¯ÙˆÙ† Ø¥Ø«Ù‚Ø§Ù„.',
    fullDescription:
      'Ø³ÙŠØ±ÙˆÙ… Piovera GO SMOOTH (100 Ù…Ù„) Ø¨ØªØ±ÙƒÙŠØ¨Ø© Nourishing & Repair Care Ø®ÙÙŠÙØ© ÙˆØ³Ø±ÙŠØ¹Ø© Ø§Ù„Ø§Ù…ØªØµØ§Øµ. ÙŠÙ…Ù†Ø­ Ø§Ù„Ø´Ø¹Ø± Ù„Ù…Ø¹Ø§Ù†Ø§Ù‹ Ø·Ø¨ÙŠØ¹ÙŠØ§Ù‹ØŒ ÙŠØºÙ„Ù‚ Ø§Ù„Ø£Ø·Ø±Ø§Ù Ø§Ù„Ù…ØªÙ‚ØµÙØ©ØŒ ÙˆÙŠØ­Ù…ÙŠ Ø§Ù„Ø´Ø¹Ø± Ù…Ù† Ø§Ù„Ø­Ø±Ø§Ø±Ø© ÙˆØ§Ù„Ø¹ÙˆØ§Ù…Ù„ Ø§Ù„Ø®Ø§Ø±Ø¬ÙŠØ© Ù…Ø¹ Ø«Ø¨Ø§Øª Ø±Ø§Ø¦Ø­Ø© Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶.',
    price: 390,
    oldPrice: 480,
    stock: 25,
    size: '100 Ù…Ù„',
    hairType: 'Ø¬Ù…ÙŠØ¹ Ø£Ù†ÙˆØ§Ø¹ Ø§Ù„Ø´Ø¹Ø± â€” Ù…Ø«Ø§Ù„ÙŠ Ù„Ù„Ø£Ø·Ø±Ø§Ù Ø§Ù„Ù…ØªÙ‚ØµÙØ© ÙˆØ§Ù„Ù‡Ø§ÙŠØ´Ø©',
    ingredients: [
      'Ø²ÙŠÙˆØª Ø­Ø±ÙŠØ±ÙŠØ© Ø®ÙÙŠÙØ© Ù„Ù„ØªØºØ°ÙŠØ© ÙˆØ§Ù„Ø¥ØµÙ„Ø§Ø­ (Nourishing & Repair Care)',
      'Ø¹ÙˆØ§Ù…Ù„ Ø­Ù…Ø§ÙŠØ© Ù„Ø£Ø·Ø±Ø§Ù Ø§Ù„Ø´Ø¹Ø± Ù…Ù† Ø§Ù„ØªÙ‚ØµÙ ÙˆØ§Ù„Ø­Ø±Ø§Ø±Ø©',
      'ÙÙŠØªØ§Ù…ÙŠÙ† E Ù„Ù„Ù…Ø¹Ø§Ù† Ø§Ù„Ø·Ø¨ÙŠØ¹ÙŠ ÙˆÙ…Ù‚Ø§ÙˆÙ…Ø© Ø§Ù„Ù‡ÙŠØ´Ø§Ù†',
      'Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ (White Musk Fragrance)',
    ],
    usage: [
      'Ø¶Ø¹ÙŠ 2 Ø¥Ù„Ù‰ 3 Ø¶Ø®Ø§Øª Ø¹Ù„Ù‰ Ø±Ø§Ø­Ø© Ø§Ù„ÙŠØ¯ ÙˆÙˆØ²Ø¹ÙŠÙ‡Ø§ Ø¹Ù„Ù‰ Ù…Ù†ØªØµÙ Ø§Ù„Ø´Ø¹Ø± ÙˆØ§Ù„Ø£Ø·Ø±Ø§Ù.',
      'ÙŠÙØ³ØªØ®Ø¯Ù… Ø¹Ù„Ù‰ Ø§Ù„Ø´Ø¹Ø± Ø§Ù„Ø±Ø·Ø¨ Ø¨Ø¹Ø¯ Ø§Ù„Ø§Ø³ØªØ­Ù…Ø§Ù… Ø£Ùˆ Ø§Ù„Ø¬Ø§Ù Ù‚Ø¨Ù„ Ø§Ù„ØªØµÙÙŠÙ.',
    ],
    image: '/images/gosmooth-serum.jpg',
    gallery: ['/images/gosmooth-serum.jpg', '/images/gosmooth-collection.jpg'],
    badge: 'Ù„Ù…Ø¹Ø§Ù† ÙˆØ­Ù…Ø§ÙŠØ©',
    status: 'approved',
    featured: true,
    rating: 5.0,
    reviewsCount: 214,
  },
];

export const SEED_BUNDLES = [
  {
    id: 'bundle-gosmooth-full',
    name: 'Ù…Ø¬Ù…ÙˆØ¹Ø© PIOVERA GO SMOOTH Ø§Ù„ÙƒØ§Ù…Ù„Ø© (4 Ù…Ù†ØªØ¬Ø§Øª)',
    subtitle: 'ØªÙ†Ø¸ÙŠÙ + ØªØ±Ø·ÙŠØ¨ + ØªØºØ°ÙŠØ© + Ù„Ù…Ø¹Ø§Ù† â€” Ø¨Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ + Ø´Ø­Ù† Ù…Ø¬Ø§Ù†ÙŠ',
    description:
      'Ø§Ù„Ø¹Ù†Ø§ÙŠØ© Ø§Ù„ÙƒØ§Ù…Ù„Ø© Ù„Ø´Ø¹Ø± Ø£ÙƒØ«Ø± ØµØ­Ø© ÙˆÙ†Ø¹ÙˆÙ…Ø© ÙˆÙ„Ù…Ø¹Ø§Ù†: Ø§Ù„Ø´Ø§Ù…Ø¨Ùˆ 500Ù…Ù„ + Ø§Ù„Ø¨Ù„Ø³Ù… 500Ù…Ù„ + Ø­Ù…Ø§Ù… Ø§Ù„ÙƒØ±ÙŠÙ… 500Ù…Ù„ + Ø§Ù„Ø³ÙŠØ±ÙˆÙ… 100Ù…Ù„ Ø¨Ø³Ø¹Ø± Ù…ÙˆÙØ± Ù…Ø¹ Ø´Ø­Ù† Ù…Ø¬Ø§Ù†ÙŠ Ù„Ø¬Ù…ÙŠØ¹ Ø§Ù„Ù…Ø­Ø§ÙØ¸Ø§Øª.',
    productIds: ['prod-shampoo', 'prod-conditioner', 'prod-mask', 'prod-serum'],
    price: 1290,
    oldPrice: 1570,
    badge: 'ÙˆÙØ± 280 Ø¬.Ù…',
    highlight: true,
    image: '/images/gosmooth-collection.jpg',
  },
  {
    id: 'bundle-repair-duo',
    name: 'Ø«Ù†Ø§Ø¦ÙŠ Ø§Ù„Ø¥ØµÙ„Ø§Ø­ ÙˆØ§Ù„Ù„Ù…Ø¹Ø§Ù† (Ø­Ù…Ø§Ù… ÙƒØ±ÙŠÙ… + Ø³ÙŠØ±ÙˆÙ…)',
    subtitle: 'Ø¥ØµÙ„Ø§Ø­ Ù…ÙƒØ«Ù Ù„Ù„ØªÙ„Ù + Ø­Ù…Ø§ÙŠØ© Ø§Ù„Ø£Ø·Ø±Ø§Ù ÙˆÙ„Ù…Ø¹Ø§Ù† ÙÙˆØ±ÙŠ',
    description:
      'Ù…Ø«Ø§Ù„ÙŠ Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ø¬Ø§Ù ÙˆØ§Ù„Ù…ØªÙ‚ØµÙ Ù„Ø§Ø³ØªØ¹Ø§Ø¯Ø© Ø§Ù„Ø·Ø±Ø§ÙˆØ© ÙˆØ§Ù„Ø§Ù†Ø³ÙŠØ§Ø¨ÙŠØ© Ù…Ù† Ø£ÙˆÙ„ Ø£Ø³Ø¨ÙˆØ¹.',
    productIds: ['prod-mask', 'prod-serum'],
    price: 740,
    oldPrice: 830,
    badge: 'ÙˆÙØ± 90 Ø¬.Ù…',
    highlight: false,
    image: '/images/gosmooth-mask.jpg',
  },
  {
    id: 'bundle-daily-wash',
    name: 'Ø«Ù†Ø§Ø¦ÙŠ Ø§Ù„ØºØ³ÙŠÙ„ Ø§Ù„ÙŠÙˆÙ…ÙŠ (Ø´Ø§Ù…Ø¨Ùˆ 500Ù…Ù„ + Ø¨Ù„Ø³Ù… 500Ù…Ù„)',
    subtitle: 'ØªÙ†Ø¸ÙŠÙ Ø¹Ù…ÙŠÙ‚ ÙˆØªØ±Ø·ÙŠØ¨ ÙŠÙˆÙ…ÙŠ Ù…ØªÙˆØ§Ø²Ù† Ø¨Ø¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶',
    description:
      'Ø¹Ø¨ÙˆØ§Øª Ø§Ù‚ØªØµØ§Ø¯ÙŠØ© 500 Ù…Ù„ ØªÙ…Ù†Ø­ Ø´Ø¹Ø±ÙƒÙ Ù†Ø¸Ø§ÙØ© Ù„Ø·ÙŠÙØ© ÙˆØªØ±Ø·ÙŠØ¨Ø§Ù‹ ÙŠØ¯ÙˆÙ… Ø·ÙˆÙŠÙ„Ø§Ù‹.',
    productIds: ['prod-shampoo', 'prod-conditioner'],
    price: 660,
    oldPrice: 740,
    badge: 'ÙˆÙØ± 80 Ø¬.Ù…',
    highlight: false,
    image: '/images/gosmooth-shampoo.jpg',
  },
];

export const SEED_SHIPPING_ZONES = [
  { id: 'gov-cairo', name: 'Ø§Ù„Ù‚Ø§Ù‡Ø±Ø©', fee: 60 },
  { id: 'gov-giza', name: 'Ø§Ù„Ø¬ÙŠØ²Ø©', fee: 60 },
  { id: 'gov-alex', name: 'Ø§Ù„Ø¥Ø³ÙƒÙ†Ø¯Ø±ÙŠØ©', fee: 70 },
  { id: 'gov-qalyubia', name: 'Ø§Ù„Ù‚Ù„ÙŠÙˆØ¨ÙŠØ©', fee: 70 },
  { id: 'gov-sharqia', name: 'Ø§Ù„Ø´Ø±Ù‚ÙŠØ©', fee: 75 },
  { id: 'gov-dakahlia', name: 'Ø§Ù„Ø¯Ù‚Ù‡Ù„ÙŠØ©', fee: 75 },
  { id: 'gov-gharbia', name: 'Ø§Ù„ØºØ±Ø¨ÙŠØ©', fee: 75 },
  { id: 'gov-menoufia', name: 'Ø§Ù„Ù…Ù†ÙˆÙÙŠØ©', fee: 75 },
  { id: 'gov-beheira', name: 'Ø§Ù„Ø¨Ø­ÙŠØ±Ø©', fee: 80 },
  { id: 'gov-damietta', name: 'Ø¯Ù…ÙŠØ§Ø·', fee: 80 },
  { id: 'gov-portsaid', name: 'Ø¨ÙˆØ±Ø³Ø¹ÙŠØ¯', fee: 80 },
  { id: 'gov-ismailia', name: 'Ø§Ù„Ø¥Ø³Ù…Ø§Ø¹ÙŠÙ„ÙŠØ©', fee: 80 },
  { id: 'gov-suez', name: 'Ø§Ù„Ø³ÙˆÙŠØ³', fee: 80 },
  { id: 'gov-fayoum', name: 'Ø§Ù„ÙÙŠÙˆÙ…', fee: 85 },
  { id: 'gov-benisuef', name: 'Ø¨Ù†ÙŠ Ø³ÙˆÙŠÙ', fee: 85 },
  { id: 'gov-minya', name: 'Ø§Ù„Ù…Ù†ÙŠØ§', fee: 90 },
  { id: 'gov-asyut', name: 'Ø£Ø³ÙŠÙˆØ·', fee: 95 },
  { id: 'gov-sohag', name: 'Ø³ÙˆÙ‡Ø§Ø¬', fee: 95 },
  { id: 'gov-qena', name: 'Ù‚Ù†Ø§', fee: 100 },
  { id: 'gov-luxor', name: 'Ø§Ù„Ø£Ù‚ØµØ±', fee: 100 },
  { id: 'gov-aswan', name: 'Ø£Ø³ÙˆØ§Ù†', fee: 110 },
  { id: 'gov-redsea', name: 'Ø§Ù„Ø¨Ø­Ø± Ø§Ù„Ø£Ø­Ù…Ø±', fee: 110 },
  { id: 'gov-matrouh', name: 'Ù…Ø·Ø±ÙˆØ­', fee: 115 },
  { id: 'gov-southsinai', name: 'Ø¬Ù†ÙˆØ¨ Ø³ÙŠÙ†Ø§Ø¡', fee: 120 },
];

export const SEED_SETTINGS = {
  freeShippingThreshold: 1200,
  payment: {
    vodafoneCashNumber: '01028491560',
    vodafoneCashName: 'PIOVERA â€” Ù…Ø­ÙØ¸Ø© Ø¨ÙŠÙˆÙÙŠØ±Ø§',
    instaPayHandle: 'piovera.cosmatics@instapay',
    instaPayNumber: '01028491560',
    instaPayName: 'PIOVERA Maison de Soin',
    instaPayLink: 'https://ipn.eg/S/piovera.cosmatics/instapay',
  },
  shippingZones: SEED_SHIPPING_ZONES,
};

export const SEED_COUPONS = [
  {
    id: 'cpn-1',
    code: 'PIOVERA10',
    type: 'percent',
    value: 10,
    minOrder: 300,
    active: true,
    expiresAt: '2027-12-31',
    usageCount: 24,
    description: 'Ø®ØµÙ… 10% Ø¹Ù„Ù‰ Ø¬Ù…ÙŠØ¹ Ù…Ù†ØªØ¬Ø§Øª GO SMOOTH',
  },
  {
    id: 'cpn-2',
    code: 'SMOOTH50',
    type: 'fixed',
    value: 50,
    minOrder: 600,
    active: true,
    expiresAt: '2027-06-30',
    usageCount: 9,
    description: 'Ø®ØµÙ… ÙÙˆØ±ÙŠ 50 Ø¬.Ù… Ù„Ù„Ø·Ù„Ø¨Ø§Øª ÙÙˆÙ‚ 600 Ø¬.Ù…',
  },
];

export const SEED_ORDERS = [
  {
    id: 'ord-1001',
    orderCode: 'PV-1001',
    createdAt: '2026-12-18T14:20:00.000Z',
    status: 'shipped',
    rejectionReason: '',
    customer: {
      fullName: 'Ù†ÙˆØ±Ù‡Ø§Ù† Ø£Ø­Ù…Ø¯ Ø§Ù„Ù…Ù†Ø´Ø§ÙˆÙŠ',
      phone: '01012345678',
      backupPhone: '01122334455',
      governorate: 'Ø§Ù„Ù‚Ø§Ù‡Ø±Ø©',
      city: 'Ø§Ù„ØªØ¬Ù…Ø¹ Ø§Ù„Ø®Ø§Ù…Ø³',
      address: 'Ø´Ø§Ø±Ø¹ Ø§Ù„ØªØ³Ø¹ÙŠÙ† Ø§Ù„Ø´Ù…Ø§Ù„ÙŠØŒ ÙƒÙ…Ø¨ÙˆÙ†Ø¯ Ù…ÙŠÙÙŠØ¯Ø§ØŒ ÙÙŠÙ„Ø§ 42',
      notes: 'Ø§Ù„Ø§ØªØµØ§Ù„ Ù‚Ø¨Ù„ Ø§Ù„ÙˆØµÙˆÙ„ Ø¨Ø³Ø§Ø¹Ø©',
    },
    items: [
      {
        id: 'bundle-gosmooth-full',
        name: 'Ù…Ø¬Ù…ÙˆØ¹Ø© PIOVERA GO SMOOTH Ø§Ù„ÙƒØ§Ù…Ù„Ø© (4 Ù…Ù†ØªØ¬Ø§Øª)',
        price: 1290,
        quantity: 1,
        image: '/images/gosmooth-collection.jpg',
        isBundle: true,
        bundleProductIds: ['prod-shampoo', 'prod-conditioner', 'prod-mask', 'prod-serum'],
      },
    ],
    subtotal: 1290,
    discount: 129,
    couponCode: 'PIOVERA10',
    shippingFee: 0,
    total: 1161,
    payment: {
      method: 'instapay',
      senderIdentifier: 'nourhan.manshawy@instapay',
      receiptImage: createMockReceiptSvg({
        provider: 'instapay',
        amount: '1,161',
        sender: 'nourhan.manshawy@instapay',
        receiver: 'piovera.cosmatics@instapay',
        refCode: 'IPN-90482155',
        date: '18/12/2026 - 02:18 PM',
      }),
      receiptName: 'instapay-pv1001.jpg',
    },
  },
  {
    id: 'ord-1002',
    orderCode: 'PV-1002',
    createdAt: '2026-12-20T11:05:00.000Z',
    status: 'pending',
    rejectionReason: '',
    customer: {
      fullName: 'Ø³Ù„Ù…Ù‰ Ø·Ø§Ø±Ù‚ Ø¹Ø¨Ø¯ Ø§Ù„Ø±Ø­Ù…Ù†',
      phone: '01098765432',
      backupPhone: '',
      governorate: 'Ø§Ù„Ø¬ÙŠØ²Ø©',
      city: 'Ø§Ù„Ø´ÙŠØ® Ø²Ø§ÙŠØ¯',
      address: 'Ø§Ù„Ø­ÙŠ Ø§Ù„Ø«Ø§Ù…Ù†ØŒ Ù…Ø¬Ø§ÙˆØ±Ø© 3ØŒ Ø¹Ù…Ø§Ø±Ø© 14ØŒ Ø§Ù„Ø¯ÙˆØ± Ø§Ù„Ø«Ø§Ù„Ø«',
      notes: 'ÙŠØ±Ø¬Ù‰ ØªØºÙ„ÙŠÙ Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª ÙƒÙ‡Ø¯ÙŠØ©',
    },
    items: [
      {
        id: 'prod-mask',
        name: 'Ø­Ù…Ø§Ù… ÙƒØ±ÙŠÙ… ÙˆÙ…Ø§Ø³Ùƒ Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
        price: 440,
        quantity: 1,
        image: '/images/gosmooth-mask.jpg',
      },
      {
        id: 'prod-serum',
        name: 'Ø³ÙŠØ±ÙˆÙ… Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
        price: 390,
        quantity: 1,
        image: '/images/gosmooth-serum.jpg',
      },
    ],
    subtotal: 830,
    discount: 83,
    couponCode: 'PIOVERA10',
    shippingFee: 60,
    total: 807,
    payment: {
      method: 'instapay',
      senderIdentifier: 'salma.tarek@instapay',
      receiptImage: createMockReceiptSvg({
        provider: 'instapay',
        amount: '807',
        sender: 'salma.tarek@instapay',
        receiver: 'piovera.cosmatics@instapay',
        refCode: 'IPN-91204489',
        date: '20/12/2026 - 11:02 AM',
      }),
      receiptName: 'instapay-receipt-salma.jpg',
    },
  },
  {
    id: 'ord-1003',
    orderCode: 'PV-1003',
    createdAt: '2026-12-20T18:40:00.000Z',
    status: 'pending',
    rejectionReason: '',
    customer: {
      fullName: 'Ù…Ø±ÙŠÙ… Ø®Ø§Ù„Ø¯ Ø§Ù„Ø´Ø±ÙŠÙ',
      phone: '01223456789',
      backupPhone: '01066554433',
      governorate: 'Ø§Ù„Ø¥Ø³ÙƒÙ†Ø¯Ø±ÙŠØ©',
      city: 'Ø³Ù…ÙˆØ­Ø©',
      address: 'Ø´Ø§Ø±Ø¹ ÙÙˆØ²ÙŠ Ù…Ø¹Ø§Ø°ØŒ Ø¨Ø±Ø¬ Ø§Ù„Ù†Ø®ÙŠÙ„ØŒ Ø´Ù‚Ø© 802',
      notes: '',
    },
    items: [
      {
        id: 'prod-shampoo',
        name: 'Ø´Ø§Ù…Ø¨Ùˆ Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
        price: 360,
        quantity: 1,
        image: '/images/gosmooth-shampoo.jpg',
      },
      {
        id: 'prod-conditioner',
        name: 'Ø¨Ù„Ø³Ù… Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
        price: 380,
        quantity: 1,
        image: '/images/gosmooth-conditioner.jpg',
      },
    ],
    subtotal: 740,
    discount: 0,
    couponCode: '',
    shippingFee: 70,
    total: 810,
    payment: {
      method: 'vodafone_cash',
      senderIdentifier: '01094827163',
      receiptImage: createMockReceiptSvg({
        provider: 'vodafone_cash',
        amount: '810',
        sender: '01094827163',
        receiver: '01028491560',
        refCode: 'VFC-66381920',
        date: '20/12/2026 - 06:36 PM',
      }),
      receiptName: 'vfc-receipt-mariam.jpg',
    },
  },
  {
    id: 'ord-1004',
    orderCode: 'PV-1004',
    createdAt: '2026-12-19T09:15:00.000Z',
    status: 'approved',
    rejectionReason: '',
    customer: {
      fullName: 'ÙŠØ§Ø³Ù…ÙŠÙ† Ù‡Ø´Ø§Ù… Ù†ØµØ§Ø±',
      phone: '01145678901',
      backupPhone: '',
      governorate: 'Ø§Ù„Ø¯Ù‚Ù‡Ù„ÙŠØ©',
      city: 'Ø§Ù„Ù…Ù†ØµÙˆØ±Ø©',
      address: 'Ø´Ø§Ø±Ø¹ Ø§Ù„Ø¬Ù…Ù‡ÙˆØ±ÙŠØ©ØŒ Ø£Ù…Ø§Ù… Ø¨ÙˆØ§Ø¨Ø© Ø§Ù„Ø¬Ø§Ù…Ø¹Ø©ØŒ Ø¹Ù…Ø§Ø±Ø© 7',
      notes: 'Ø§Ù„ØªØ³Ù„ÙŠÙ… Ø¨Ø¹Ø¯ Ø§Ù„Ø³Ø§Ø¹Ø© 3 Ø¹ØµØ±Ø§Ù‹',
    },
    items: [
      {
        id: 'prod-serum',
        name: 'Ø³ÙŠØ±ÙˆÙ… Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
        price: 390,
        quantity: 2,
        image: '/images/gosmooth-serum.jpg',
      },
    ],
    subtotal: 780,
    discount: 50,
    couponCode: 'SMOOTH50',
    shippingFee: 75,
    total: 805,
    payment: {
      method: 'vodafone_cash',
      senderIdentifier: '01055112233',
      receiptImage: createMockReceiptSvg({
        provider: 'vodafone_cash',
        amount: '805',
        sender: '01055112233',
        receiver: '01028491560',
        refCode: 'VFC-65902114',
        date: '19/12/2026 - 09:10 AM',
      }),
      receiptName: 'vfc-pv1004.jpg',
    },
  },
  {
    id: 'ord-1005',
    orderCode: 'PV-1005',
    createdAt: '2026-12-17T20:10:00.000Z',
    status: 'rejected',
    rejectionReason:
      'Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…Ø­ÙˆÙ‘Ù„ ÙÙŠ Ø§Ù„Ø¥ÙŠØµØ§Ù„ Ù„Ø§ ÙŠØ·Ø§Ø¨Ù‚ Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø·Ù„Ø¨ â€” ÙŠØ±Ø¬Ù‰ Ø§Ù„ØªÙˆØ§ØµÙ„ Ù…Ø¹Ù†Ø§ Ø¹Ø¨Ø± Ø§Ù„Ø¯Ø¹Ù… Ø£Ùˆ Ø¥Ø¹Ø§Ø¯Ø© Ø¥Ø±Ø³Ø§Ù„ Ø¥ÙŠØµØ§Ù„ Ø§Ù„ØªØ­ÙˆÙŠÙ„ Ø§Ù„ÙƒØ§Ù…Ù„.',
    customer: {
      fullName: 'Ø±Ù†Ø§ Ù…Ø­Ù…ÙˆØ¯ ÙØªØ­ÙŠ',
      phone: '01551234567',
      backupPhone: '',
      governorate: 'Ø§Ù„Ù‚Ø§Ù‡Ø±Ø©',
      city: 'Ù…Ø¯ÙŠÙ†Ø© Ù†ØµØ±',
      address: 'Ø´Ø§Ø±Ø¹ Ø¹Ø¨Ø§Ø³ Ø§Ù„Ø¹Ù‚Ø§Ø¯ØŒ Ø¹Ù…Ø§Ø±Ø© 28ØŒ Ø§Ù„Ø¯ÙˆØ± Ø§Ù„Ø®Ø§Ù…Ø³',
      notes: '',
    },
    items: [
      {
        id: 'prod-mask',
        name: 'Ø­Ù…Ø§Ù… ÙƒØ±ÙŠÙ… ÙˆÙ…Ø§Ø³Ùƒ Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
        price: 440,
        quantity: 1,
        image: '/images/gosmooth-mask.jpg',
      },
    ],
    subtotal: 440,
    discount: 0,
    couponCode: '',
    shippingFee: 60,
    total: 500,
    payment: {
      method: 'vodafone_cash',
      senderIdentifier: '01011229988',
      receiptImage: createMockReceiptSvg({
        provider: 'vodafone_cash',
        amount: '400',
        sender: '01011229988',
        receiver: '01028491560',
        refCode: 'VFC-64810023',
        date: '17/12/2026 - 08:05 PM',
      }),
      receiptName: 'vfc-pv1005.jpg',
    },
  },
];

export const SEED_ACTIVITY_LOGS = [
  {
    id: 'log-1',
    timestamp: '2026-12-20T09:30:00.000Z',
    actor: 'Super Admin',
    entity: 'order',
    action: 'ØªØ£ÙƒÙŠØ¯ Ø·Ù„Ø¨',
    summary: 'ØªÙ…Øª Ø§Ù„Ù…ÙˆØ§ÙÙ‚Ø© Ø¹Ù„Ù‰ Ø§Ù„Ø·Ù„Ø¨ PV-1004 ÙˆØ®ØµÙ… Ø§Ù„Ù…Ø®Ø²ÙˆÙ† ØªÙ„Ù‚Ø§Ø¦ÙŠØ§Ù‹',
    oldValue: 'Ù‚ÙŠØ¯ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©',
    newValue: 'ØªÙ… Ø§Ù„ØªØ£ÙƒÙŠØ¯',
  },
  {
    id: 'log-2',
    timestamp: '2026-12-19T16:45:00.000Z',
    actor: 'Super Admin',
    entity: 'product',
    action: 'ØªØ­Ø¯ÙŠØ« Ø³Ø¹Ø±',
    summary: 'ØªØ¹Ø¯ÙŠÙ„ Ø³Ø¹Ø± Ø³ÙŠØ±ÙˆÙ… Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
    oldValue: '420 Ø¬.Ù…',
    newValue: '390 Ø¬.Ù…',
  },
  {
    id: 'log-3',
    timestamp: '2026-12-18T17:10:00.000Z',
    actor: 'Super Admin',
    entity: 'order',
    action: 'Ø´Ø­Ù† Ø·Ù„Ø¨',
    summary: 'ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø§Ù„Ø·Ù„Ø¨ PV-1001 Ø¥Ù„Ù‰ ØªÙ… Ø§Ù„Ø´Ø­Ù†',
    oldValue: 'ØªÙ… Ø§Ù„ØªØ£ÙƒÙŠØ¯',
    newValue: 'ØªÙ… Ø§Ù„Ø´Ø­Ù†',
  },
];

export const SEED_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Ø¯. Ù‡Ø§Ø¬Ø± Ø§Ù„Ø³Ø¹ÙŠØ¯',
    city: 'Ø§Ù„Ù‚Ø§Ù‡Ø±Ø© â€” Ø§Ù„Ù…Ø¹Ø§Ø¯ÙŠ',
    rating: 5,
    product: 'Ù…Ø¬Ù…ÙˆØ¹Ø© GO SMOOTH Ø§Ù„ÙƒØ§Ù…Ù„Ø©',
    text: 'Ù…Ø¬Ù…ÙˆØ¹Ø© GO SMOOTH ÙØ±Ù‚Øª Ù…Ø¹ Ø´Ø¹Ø±ÙŠ Ù…Ù† Ø£ÙˆÙ„ Ø£Ø³Ø¨ÙˆØ¹! Ø§Ù„Ù†Ø¹ÙˆÙ…Ø© ÙˆØ§Ù„Ù„Ù…Ø¹Ø§Ù† Ø®ÙŠØ§Ù„ÙŠÙŠÙ† ÙˆØ¹Ø·Ø± Ø§Ù„Ù…Ø³Ùƒ Ø§Ù„Ø£Ø¨ÙŠØ¶ Ø«Ø§Ø¨Øª ÙÙŠ Ø§Ù„Ø´Ø¹Ø± Ù„Ø£ÙŠØ§Ù….',
    verified: true,
    date: 'Ù…Ù†Ø° Ø£Ø³Ø¨ÙˆØ¹',
  },
  {
    id: 'rev-2',
    name: 'Ù†Ø§Ø¯ÙŠÙ† Ø§Ù„Ø´Ø§ÙØ¹ÙŠ',
    city: 'Ø§Ù„Ø¥Ø³ÙƒÙ†Ø¯Ø±ÙŠØ©',
    rating: 5,
    product: 'Ø³ÙŠØ±ÙˆÙ… Ø§Ù„Ø´Ø¹Ø± GO SMOOTH',
    text: 'Ø£Ø®Ù Ø³ÙŠØ±ÙˆÙ… Ø¬Ø±Ø¨ØªÙ‡! Ù…Ø´ Ø¨ÙŠØ¯Ù‡Ù†Ù† Ù†Ù‡Ø§Ø¦ÙŠØ§Ù‹ ÙˆØ¨ÙŠØ·ÙÙŠ Ø§Ù„Ù‡ÙŠØ´Ø§Ù† ÙÙŠ Ø«ÙˆØ§Ù†ÙŠ ÙˆØ¨ÙŠØ­Ù…ÙŠ Ø§Ù„Ø£Ø·Ø±Ø§Ù Ù…Ù† Ø§Ù„ØªÙ‚ØµÙ ÙˆØ§Ù„Ø­Ø±Ø§Ø±Ø©.',
    verified: true,
    date: 'Ù…Ù†Ø° Ø£Ø³Ø¨ÙˆØ¹ÙŠÙ†',
  },
  {
    id: 'rev-3',
    name: 'Ù…ÙŠØ§Ø¯Ø© Ø§Ù„Ø¬Ù†Ø¯ÙŠ',
    city: 'Ø§Ù„Ø¬ÙŠØ²Ø© â€” Ø§Ù„Ø´ÙŠØ® Ø²Ø§ÙŠØ¯',
    rating: 5,
    product: 'Ø­Ù…Ø§Ù… ÙƒØ±ÙŠÙ… GO SMOOTH',
    text: 'Ø´Ø¹Ø±ÙŠ ÙƒØ§Ù† Ù…Ø¬Ù‡Ø¯ Ø¬Ø¯Ø§Ù‹ Ù…Ù† Ø§Ù„ØµØ¨ØºØ©ØŒ ÙˆØ­Ù…Ø§Ù… Ø§Ù„ÙƒØ±ÙŠÙ… Ø±Ø¬Ù‘Ø¹Ù„Ù‡ Ø·Ø±Ø§ÙˆØ© ÙˆÙ„Ù…Ø¹Ø© Ø±Ù‡ÙŠØ¨Ø© Ù…Ù† Ø£ÙˆÙ„ Ø§Ø³ØªØ®Ø¯Ø§Ù… ÙˆØ§Ù„Ø¹Ø¨ÙˆØ© 500 Ù…Ù„ ÙƒØ¨ÙŠØ±Ø© Ø¬Ø¯Ø§Ù‹.',
    verified: true,
    date: 'Ù…Ù†Ø° 3 Ø£Ø³Ø§Ø¨ÙŠØ¹',
  },
  {
    id: 'rev-4',
    name: 'ÙØ±Ø­ Ù…ØµØ·ÙÙ‰',
    city: 'Ø§Ù„Ù…Ù†ØµÙˆØ±Ø©',
    rating: 5,
    product: 'Ø´Ø§Ù…Ø¨Ùˆ ÙˆØ¨Ù„Ø³Ù… GO SMOOTH',
    text: 'Ø§Ù„Ø´Ø§Ù…Ø¨Ùˆ Ø¨ÙŠÙ†Ø¶Ù Ø¨Ù„Ø·Ù Ù…Ù† ØºÙŠØ± Ù…Ø§ ÙŠÙ†Ø´Ù‘Ù Ø§Ù„Ø´Ø¹Ø±ØŒ ÙˆØ§Ù„Ø¨Ù„Ø³Ù… Ø¨ÙŠÙÙƒ Ø§Ù„ØªØ´Ø§Ø¨Ùƒ ÙÙˆØ±Ø§Ù‹. Ø§Ù„ØªØºÙ„ÙŠÙ Ø±Ø§Ù‚ÙŠ Ø¬Ø¯Ø§Ù‹ ÙˆØ§Ù„ØªÙˆØµÙŠÙ„ Ø³Ø±ÙŠØ¹.',
    verified: true,
    date: 'Ù…Ù†Ø° Ø´Ù‡Ø±',
  },
];

export const SEED_FAQS = [
  {
    id: 'faq-1',
    question: 'Ù‡Ù„ Ù…Ø¬Ù…ÙˆØ¹Ø© GO SMOOTH Ù…Ù†Ø§Ø³Ø¨Ø© Ù„Ù„Ø´Ø¹Ø± Ø§Ù„Ù…Ø¹Ø§Ù„Ø¬ Ø¨Ø§Ù„Ø¨Ø±ÙˆØªÙŠÙ† Ø£Ùˆ Ø§Ù„Ù…ØµØ¨ÙˆØºØŸ',
    answer:
      'Ù†Ø¹Ù… Ø¨Ø§Ù„ØªØ£ÙƒÙŠØ¯! Ø¬Ù…ÙŠØ¹ Ù…Ù†ØªØ¬Ø§Øª Piovera GO SMOOTH Ù…ØµÙ…Ù…Ø© Ù„Ø¬Ù…ÙŠØ¹ Ø£Ù†ÙˆØ§Ø¹ Ø§Ù„Ø´Ø¹Ø± ÙˆØ®Ø§Ù„ÙŠØ© Ù…Ù† Ø§Ù„Ø³Ù„ÙØ§Øª Ø§Ù„Ù‚Ø§Ø³ÙŠØ© ÙˆØ§Ù„Ø¨Ø§Ø±Ø§Ø¨ÙŠÙ†ØŒ Ù…Ù…Ø§ ÙŠØ¬Ø¹Ù„Ù‡Ø§ Ù…Ø«Ø§Ù„ÙŠØ© Ù„Ù„Ø­ÙØ§Ø¸ Ø¹Ù„Ù‰ Ù†ØªØ§Ø¦Ø¬ Ø§Ù„Ø¨Ø±ÙˆØªÙŠÙ† ÙˆØ«Ø¨Ø§Øª Ø§Ù„ØµØ¨ØºØ©.',
  },
  {
    id: 'faq-2',
    question: 'Ù…Ø§ Ù‡Ùˆ Ø­Ø¬Ù… Ø¹Ø¨ÙˆØ§Øª Ù…Ø¬Ù…ÙˆØ¹Ø© GO SMOOTHØŸ',
    answer:
      'Ø¹Ø¨ÙˆØ§Øª Ø§Ù„Ø´Ø§Ù…Ø¨Ùˆ ÙˆØ§Ù„Ø¨Ù„Ø³Ù… ÙˆØ­Ù…Ø§Ù… Ø§Ù„ÙƒØ±ÙŠÙ… ØªØ£ØªÙŠ Ø¨Ø­Ø¬Ù… Ø¹Ø§Ø¦Ù„ÙŠ ÙƒØ¨ÙŠØ± 500 Ù…Ù„ Ù„ØªÙƒÙÙŠÙƒÙ Ù„ÙØªØ±Ø© Ø·ÙˆÙŠÙ„Ø©ØŒ ÙˆØ³ÙŠØ±ÙˆÙ… Ø§Ù„Ø´Ø¹Ø± ÙŠØ£ØªÙŠ Ø¨Ø­Ø¬Ù… 100 Ù…Ù„ Ø¨Ø¶ØºØ§Ø· Ø¹Ù…Ù„ÙŠ.',
  },
  {
    id: 'faq-3',
    question: 'ÙƒÙŠÙ ÙŠØªÙ… ØªØ£ÙƒÙŠØ¯ Ø§Ù„Ø·Ù„Ø¨ ÙˆØ§Ù„Ø¯ÙØ¹ Ø¹Ø¨Ø± Ø¥Ù†Ø³ØªØ§Ø¨Ø§ÙŠ Ø£Ùˆ ÙÙˆØ¯Ø§ÙÙˆÙ† ÙƒØ§Ø´ØŸ',
    answer:
      'Ø¨Ø¹Ø¯ Ø§Ø®ØªÙŠØ§Ø± Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª ÙˆØ¥Ø¯Ø®Ø§Ù„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø´Ø­Ù†ØŒ Ø³ØªØ¸Ù‡Ø± Ù„ÙƒÙ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø­Ø³Ø§Ø¨ Ø§Ù„Ø±Ø³Ù…ÙŠ Ù„Ù€ PIOVERA Ù…Ø¹ Ø²Ø± Ù†Ø³Ø® Ø³Ø±ÙŠØ¹. Ø¨Ø¹Ø¯ Ø§Ù„ØªØ­ÙˆÙŠÙ„ ØªØ±ÙØ¹ÙŠÙ† ØµÙˆØ±Ø© Ø§Ù„Ø¥ÙŠØµØ§Ù„ Ø¯Ø§Ø®Ù„ Ø§Ù„Ù†Ù…ÙˆØ°Ø¬ Ù„ÙŠØªÙ… Ù…Ø±Ø§Ø¬Ø¹ØªÙ‡ ÙˆØªØ£ÙƒÙŠØ¯Ù‡ Ø®Ù„Ø§Ù„ Ø³Ø§Ø¹Ø§Øª Ù‚Ù„ÙŠÙ„Ø©.',
  },
  {
    id: 'faq-4',
    question: 'ÙƒÙ… ØªØ³ØªØºØ±Ù‚ Ù…Ø¯Ø© Ø§Ù„Ø´Ø­Ù† Ù„Ø¬Ù…ÙŠØ¹ Ù…Ø­Ø§ÙØ¸Ø§Øª Ù…ØµØ±ØŸ',
    answer:
      'ÙŠØµÙ„ Ø§Ù„Ø·Ù„Ø¨ Ø¯Ø§Ø®Ù„ Ø§Ù„Ù‚Ø§Ù‡Ø±Ø© ÙˆØ§Ù„Ø¬ÙŠØ²Ø© Ø®Ù„Ø§Ù„ 1 Ø¥Ù„Ù‰ 2 ÙŠÙˆÙ… Ø¹Ù…Ù„ Ù…Ù† ØªØ£ÙƒÙŠØ¯ Ø§Ù„Ø¯ÙØ¹ØŒ ÙˆÙ„Ù„Ø¥Ø³ÙƒÙ†Ø¯Ø±ÙŠØ© ÙˆØ§Ù„Ø¯Ù„ØªØ§ Ø®Ù„Ø§Ù„ 2 Ø¥Ù„Ù‰ 3 Ø£ÙŠØ§Ù… Ø¹Ù…Ù„ØŒ ÙˆÙ„Ù„ØµØ¹ÙŠØ¯ ÙˆØ§Ù„Ù…Ø­Ø§ÙØ¸Ø§Øª Ø§Ù„Ø­Ø¯ÙˆØ¯ÙŠØ© Ø®Ù„Ø§Ù„ 3 Ø¥Ù„Ù‰ 4 Ø£ÙŠØ§Ù… Ø¹Ù…Ù„.',
  },
];
