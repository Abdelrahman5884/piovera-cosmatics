// Mock receipt SVGs encoded as data URIs so Admin receipt preview & zoom work immediately out of the box.
const createMockReceiptSvg = ({ provider, amount, sender, receiver, refCode, date }) => {
  const accent = provider === 'instapay' ? '#5E3B8C' : '#C81E1E';
  const title = provider === 'instapay' ? 'InstaPay — تأكيد تحويل ناجح' : 'Vodafone Cash — إيصال تحويل';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="720" viewBox="0 0 520 720">
    <rect width="520" height="720" rx="28" fill="#F6FAFD"/>
    <rect x="0" y="0" width="520" height="140" rx="28" fill="${accent}"/>
    <rect x="0" y="110" width="520" height="30" fill="${accent}"/>
    <circle cx="260" cy="70" r="30" fill="rgba(255,255,255,0.18)"/>
    <path d="M247 70 L257 80 L275 60" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="260" y="122" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="20" font-weight="bold">${title}</text>
    <rect x="34" y="170" width="452" height="115" rx="18" fill="#FFFFFF" stroke="#E8E1D8" stroke-width="2"/>
    <text x="260" y="206" text-anchor="middle" fill="#64748B" font-family="Arial, sans-serif" font-size="16">المبلغ المحوّل</text>
    <text x="260" y="256" text-anchor="middle" fill="#111111" font-family="Arial, sans-serif" font-size="40" font-weight="bold">${amount} EGP</text>
    <rect x="34" y="310" width="452" height="310" rx="18" fill="#FFFFFF" stroke="#E8E1D8" stroke-width="2"/>
    <text x="454" y="356" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">من الحساب / الرقم</text>
    <text x="66" y="356" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${sender}</text>
    <line x1="56" y1="382" x2="464" y2="382" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="422" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">إلى المستلم</text>
    <text x="66" y="422" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${receiver}</text>
    <line x1="56" y1="448" x2="464" y2="448" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="488" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">رقم العملية المرجعي</text>
    <text x="66" y="488" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${refCode}</text>
    <line x1="56" y1="514" x2="464" y2="514" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="554" text-anchor="end" fill="#64748B" font-family="Arial, sans-serif" font-size="15">التاريخ والوقت</text>
    <text x="66" y="554" text-anchor="start" fill="#111111" font-family="Arial, sans-serif" font-size="15">${date}</text>
    <rect x="165" y="576" width="190" height="30" rx="15" fill="#E9EFE8"/>
    <text x="260" y="596" text-anchor="middle" fill="#166534" font-family="Arial, sans-serif" font-size="14" font-weight="bold">تمت العملية بنجاح ✓</text>
    <text x="260" y="672" text-anchor="middle" fill="#94A3B8" font-family="Arial, sans-serif" font-size="13">Sample Receipt Preview — PIOVERA Maison de Soin</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const SEED_CATEGORIES = [
  {
    id: 'cat-cleanse',
    name: 'تنظيف وتغذية',
    slug: 'cleanse',
    description: 'تنظيف عميق ولطيف للشعر وفروة الرأس مع تغذية فورية.',
    order: 1,
    visible: true,
  },
  {
    id: 'cat-hydration',
    name: 'ترطيب عميق',
    slug: 'hydration',
    description: 'ترطيب مكثف يعيد الحيوية والنعومة للشعر الجاف والتالف.',
    order: 2,
    visible: true,
  },
  {
    id: 'cat-repair',
    name: 'إصلاح وترميم',
    slug: 'repair',
    description: 'علاج مكثف للشعر التالف والمتقصف من الجذور حتى الأطراف.',
    order: 3,
    visible: true,
  },
  {
    id: 'cat-shine',
    name: 'لمعان وحماية',
    slug: 'shine',
    description: 'لمعان طبيعي وحماية متكاملة لأطراف الشعر من التقصف والحرارة.',
    order: 4,
    visible: true,
  },
];

export const SEED_PRODUCTS = [
  {
    id: 'prod-shampoo',
    name: 'شامبو الشعر GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH • Hair Shampoo',
    categoryId: 'cat-cleanse',
    shortDescription: 'تنظيف عميق وتغذية وإصلاح للشعر بعطر المسك الأبيض الفاخر — مناسب لجميع أنواع الشعر.',
    fullDescription:
      'شامبو Piovera GO SMOOTH بحجم عائلي 500 مل، مصمم بتركيبة Nourishing & Repair Care لتنظيف فروة الرأس والشعر بعمق ولطف دون تجفيف، مع تغذية مكثفة ولمسة عطر المسك الأبيض (White Musk Fragrance) التي تدوم طويلاً.',
    price: 360,
    oldPrice: 440,
    costPrice: 145,
    stock: 32,
    size: '500 مل',
    hairType: 'جميع أنواع الشعر (All Hair Types) — مثالي للشعر الجاف والتالف',
    ingredients: [
      'تركيبة Nourishing & Repair Care للتغذية والإصلاح',
      'عطر المسك الأبيض الفاخر (White Musk Fragrance)',
      'عناصر ترطيب لطيفة تحافظ على نعومة الشعرة',
      'خالٍ من السلفات القاسية والبارابين',
    ],
    usage: [
      'بلّلي الشعر جيداً بالماء الفاتر.',
      'ضعي كمية مناسبة ودلكي فروة الرأس والشعر بلطف لمدة دقيقتين.',
      'اشطفي جيداً بالماء ثم اتبعيه ببلسم أو حمام كريم GO SMOOTH.',
    ],
    image: '/images/gosmooth-shampoo.jpg',
    gallery: ['/images/gosmooth-shampoo.jpg', '/images/gosmooth-collection.jpg'],
    badge: '500 مل • المسك الأبيض',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 168,
  },
  {
    id: 'prod-conditioner',
    name: 'بلسم الشعر GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH • Hair Conditioner',
    categoryId: 'cat-hydration',
    shortDescription: 'ترطيب عميق وترميم للشعر الجاف والتالف ولون أكثر حيوية — عطر المسك الأبيض.',
    fullDescription:
      'بلسم Piovera GO SMOOTH (500 مل) بتركيبة Deep Hydration & Hair Repair التي تعتني بالشعر من الجذور حتى الأطراف. يفك التشابك فوراً، يمنح ترطيباً عميقاً، ويعيد المرونة والحيوية للشعر الجاف والمجهد بعبير المسك الأبيض.',
    price: 380,
    oldPrice: 460,
    costPrice: 155,
    stock: 27,
    size: '500 مل',
    hairType: 'جميع أنواع الشعر — خاصة الشعر الجاف والتالف (Dry & Damaged Hair)',
    ingredients: [
      'مركّب الترطيب العميق (Deep Hydration Complex)',
      'عناصر ترميم وإصلاح ألياف الشعر التالف',
      'عطر المسك الأبيض (White Musk Fragrance)',
      'مكوّنات منعمّة تمنع التشابك والهيشان',
    ],
    usage: [
      'بعد غسل الشعر بشامبو GO SMOOTH، وزعي البلسم على منتصف الشعر والأطراف.',
      'اتركيه من 3 إلى 5 دقائق ليتغلغل الترطيب داخل الشعرة.',
      'اشطفي جيداً بالماء الفاتر للحصول على نعومة فورية.',
    ],
    image: '/images/gosmooth-conditioner.jpg',
    gallery: ['/images/gosmooth-conditioner.jpg', '/images/gosmooth-collection.jpg'],
    badge: 'ترطيب عميق',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 145,
  },
  {
    id: 'prod-mask',
    name: 'حمام كريم وماسك الشعر GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH • Hair Treatment Mask',
    categoryId: 'cat-repair',
    shortDescription: 'إصلاح مكثف وتغذية عميقة للشعر الجاف والتالف مع نعومة ولمعان فوري.',
    fullDescription:
      'حمام كريم Piovera GO SMOOTH Hair Treatment Mask (500 مل) بقوام كريمي غني يمنح Deep Nourishment للشعر الجاف والتالف. يرمّم الألياف المتضررة، يقلل الهيشان، ويعيد الانسيابية واللمعان الحريري من أول جلسة.',
    price: 440,
    oldPrice: 540,
    costPrice: 185,
    stock: 21,
    size: '500 مل',
    hairType: 'الشعر الجاف، التالف، والمصبوغ (Damaged & Dry Hair)',
    ingredients: [
      'مركّب التغذية العميقة (Deep Nourishment Formula)',
      'عوامل ترميم وإصلاح التلف والتقصف',
      'زبدة وزيوت نباتية مرطبة فائقة النعومة',
      'عطر المسك الأبيض الفاخر',
    ],
    usage: [
      'يُوضع على شعر نظيف ورطب بعد الشامبو من المنتصف حتى الأطراف.',
      'يُترك لمدة 10 إلى 15 دقيقة لتغذية وإصلاح عميق.',
      'يُشطف جيداً بالماء الفاتر، ويُستخدم مرة إلى مرتين أسبوعياً.',
    ],
    image: '/images/gosmooth-mask.jpg',
    gallery: ['/images/gosmooth-mask.jpg', '/images/gosmooth-collection.jpg'],
    badge: 'إصلاح مكثف',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 192,
  },
  {
    id: 'prod-serum',
    name: 'سيروم الشعر GO SMOOTH',
    englishName: 'PIOVERA GO SMOOTH • Hair Serum',
    categoryId: 'cat-shine',
    shortDescription: 'لمعان طبيعي وتقليل التقصف وحماية أطراف الشعر مع تغذية مكثفة دون إثقال.',
    fullDescription:
      'سيروم Piovera GO SMOOTH (100 مل) بتركيبة Nourishing & Repair Care خفيفة وسريعة الامتصاص. يمنح الشعر لمعاناً طبيعياً، يغلق الأطراف المتقصفة، ويحمي الشعر من الحرارة والعوامل الخارجية مع ثبات رائحة المسك الأبيض.',
    price: 390,
    oldPrice: 480,
    costPrice: 160,
    stock: 25,
    size: '100 مل',
    hairType: 'جميع أنواع الشعر — مثالي للأطراف المتقصفة والهايشة',
    ingredients: [
      'زيوت حريرية خفيفة للتغذية والإصلاح (Nourishing & Repair Care)',
      'عوامل حماية لأطراف الشعر من التقصف والحرارة',
      'فيتامين E للمعان الطبيعي ومقاومة الهيشان',
      'عطر المسك الأبيض (White Musk Fragrance)',
    ],
    usage: [
      'ضعي 2 إلى 3 ضخات على راحة اليد ووزعيها على منتصف الشعر والأطراف.',
      'يُستخدم على الشعر الرطب بعد الاستحمام أو الجاف قبل التصفيف.',
    ],
    image: '/images/gosmooth-serum.jpg',
    gallery: ['/images/gosmooth-serum.jpg', '/images/gosmooth-collection.jpg'],
    badge: 'لمعان وحماية',
    status: 'approved',
    featured: true,
    rating: 5.0,
    reviewsCount: 214,
  },
];

export const SEED_BUNDLES = [
  {
    id: 'bundle-gosmooth-full',
    name: 'مجموعة PIOVERA GO SMOOTH الكاملة (4 منتجات)',
    subtitle: 'تنظيف + ترطيب + تغذية + لمعان — بعطر المسك الأبيض + شحن مجاني',
    description:
      'العناية الكاملة لشعر أكثر صحة ونعومة ولمعان: الشامبو 500مل + البلسم 500مل + حمام الكريم 500مل + السيروم 100مل بسعر موفر مع شحن مجاني لجميع المحافظات.',
    productIds: ['prod-shampoo', 'prod-conditioner', 'prod-mask', 'prod-serum'],
    price: 1290,
    oldPrice: 1570,
    badge: 'وفر 280 ج.م',
    highlight: true,
    image: '/images/gosmooth-collection.jpg',
  },
  {
    id: 'bundle-repair-duo',
    name: 'ثنائي الإصلاح واللمعان (حمام كريم + سيروم)',
    subtitle: 'إصلاح مكثف للتلف + حماية الأطراف ولمعان فوري',
    description:
      'مثالي للشعر الجاف والمتقصف لاستعادة الطراوة والانسيابية من أول أسبوع.',
    productIds: ['prod-mask', 'prod-serum'],
    price: 740,
    oldPrice: 830,
    badge: 'وفر 90 ج.م',
    highlight: false,
    image: '/images/gosmooth-mask.jpg',
  },
  {
    id: 'bundle-daily-wash',
    name: 'ثنائي الغسيل اليومي (شامبو 500مل + بلسم 500مل)',
    subtitle: 'تنظيف عميق وترطيب يومي متوازن بعطر المسك الأبيض',
    description:
      'عبوات اقتصادية 500 مل تمنح شعركِ نظافة لطيفة وترطيباً يدوم طويلاً.',
    productIds: ['prod-shampoo', 'prod-conditioner'],
    price: 660,
    oldPrice: 740,
    badge: 'وفر 80 ج.م',
    highlight: false,
    image: '/images/gosmooth-shampoo.jpg',
  },
];

export const SEED_SHIPPING_ZONES = [
  { id: 'gov-cairo', name: 'القاهرة', fee: 60 },
  { id: 'gov-giza', name: 'الجيزة', fee: 60 },
  { id: 'gov-alex', name: 'الإسكندرية', fee: 70 },
  { id: 'gov-qalyubia', name: 'القليوبية', fee: 70 },
  { id: 'gov-sharqia', name: 'الشرقية', fee: 75 },
  { id: 'gov-dakahlia', name: 'الدقهلية', fee: 75 },
  { id: 'gov-gharbia', name: 'الغربية', fee: 75 },
  { id: 'gov-menoufia', name: 'المنوفية', fee: 75 },
  { id: 'gov-beheira', name: 'البحيرة', fee: 80 },
  { id: 'gov-damietta', name: 'دمياط', fee: 80 },
  { id: 'gov-portsaid', name: 'بورسعيد', fee: 80 },
  { id: 'gov-ismailia', name: 'الإسماعيلية', fee: 80 },
  { id: 'gov-suez', name: 'السويس', fee: 80 },
  { id: 'gov-fayoum', name: 'الفيوم', fee: 85 },
  { id: 'gov-benisuef', name: 'بني سويف', fee: 85 },
  { id: 'gov-minya', name: 'المنيا', fee: 90 },
  { id: 'gov-asyut', name: 'أسيوط', fee: 95 },
  { id: 'gov-sohag', name: 'سوهاج', fee: 95 },
  { id: 'gov-qena', name: 'قنا', fee: 100 },
  { id: 'gov-luxor', name: 'الأقصر', fee: 100 },
  { id: 'gov-aswan', name: 'أسوان', fee: 110 },
  { id: 'gov-redsea', name: 'البحر الأحمر', fee: 110 },
  { id: 'gov-matrouh', name: 'مطروح', fee: 115 },
  { id: 'gov-southsinai', name: 'جنوب سيناء', fee: 120 },
];

export const SEED_SETTINGS = {
  freeShippingThreshold: 1200,
  payment: {
    vodafoneCashNumber: '01028491560',
    vodafoneCashName: 'PIOVERA — محفظة بيوفيرا',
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
    description: 'خصم 10% على جميع منتجات GO SMOOTH',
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
    description: 'خصم فوري 50 ج.م للطلبات فوق 600 ج.م',
  },
  {
    id: 'cpn-gift-10',
    code: 'GIFT10',
    type: 'percent',
    value: 10,
    minOrder: 0,
    active: true,
    expiresAt: '2027-12-31',
    usageCount: 0,
    description: 'هدية صندوق الخصم المفاجئ — خصم 10%',
  },
  {
    id: 'cpn-gift-15',
    code: 'GIFT15',
    type: 'percent',
    value: 15,
    minOrder: 0,
    active: true,
    expiresAt: '2027-12-31',
    usageCount: 0,
    description: 'هدية صندوق الخصم المفاجئ — خصم 15%',
  },
  {
    id: 'cpn-gift-20',
    code: 'GIFT20',
    type: 'percent',
    value: 20,
    minOrder: 0,
    active: true,
    expiresAt: '2027-12-31',
    usageCount: 0,
    description: 'هدية صندوق الخصم المفاجئ — خصم 20%',
  },
  {
    id: 'cpn-gift-25',
    code: 'GIFT25',
    type: 'percent',
    value: 25,
    minOrder: 0,
    active: true,
    expiresAt: '2027-12-31',
    usageCount: 0,
    description: 'هدية صندوق الخصم المفاجئ — خصم 25%',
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
      fullName: 'نورهان أحمد المنشاوي',
      phone: '01012345678',
      backupPhone: '01122334455',
      governorate: 'القاهرة',
      city: 'التجمع الخامس',
      address: 'شارع التسعين الشمالي، كمبوند ميفيدا، فيلا 42',
      notes: 'الاتصال قبل الوصول بساعة',
    },
    items: [
      {
        id: 'bundle-gosmooth-full',
        name: 'مجموعة PIOVERA GO SMOOTH الكاملة (4 منتجات)',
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
      fullName: 'سلمى طارق عبد الرحمن',
      phone: '01098765432',
      backupPhone: '',
      governorate: 'الجيزة',
      city: 'الشيخ زايد',
      address: 'الحي الثامن، مجاورة 3، عمارة 14، الدور الثالث',
      notes: 'يرجى تغليف المنتجات كهدية',
    },
    items: [
      {
        id: 'prod-mask',
        name: 'حمام كريم وماسك الشعر GO SMOOTH',
        price: 440,
        quantity: 1,
        image: '/images/gosmooth-mask.jpg',
      },
      {
        id: 'prod-serum',
        name: 'سيروم الشعر GO SMOOTH',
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
      fullName: 'مريم خالد الشريف',
      phone: '01223456789',
      backupPhone: '01066554433',
      governorate: 'الإسكندرية',
      city: 'سموحة',
      address: 'شارع فوزي معاذ، برج النخيل، شقة 802',
      notes: '',
    },
    items: [
      {
        id: 'prod-shampoo',
        name: 'شامبو الشعر GO SMOOTH',
        price: 360,
        quantity: 1,
        image: '/images/gosmooth-shampoo.jpg',
      },
      {
        id: 'prod-conditioner',
        name: 'بلسم الشعر GO SMOOTH',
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
      fullName: 'ياسمين هشام نصار',
      phone: '01145678901',
      backupPhone: '',
      governorate: 'الدقهلية',
      city: 'المنصورة',
      address: 'شارع الجمهورية، أمام بوابة الجامعة، عمارة 7',
      notes: 'التسليم بعد الساعة 3 عصراً',
    },
    items: [
      {
        id: 'prod-serum',
        name: 'سيروم الشعر GO SMOOTH',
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
      'المبلغ المحوّل في الإيصال لا يطابق إجمالي الطلب — يرجى التواصل معنا عبر الدعم أو إعادة إرسال إيصال التحويل الكامل.',
    customer: {
      fullName: 'رنا محمود فتحي',
      phone: '01551234567',
      backupPhone: '',
      governorate: 'القاهرة',
      city: 'مدينة نصر',
      address: 'شارع عباس العقاد، عمارة 28، الدور الخامس',
      notes: '',
    },
    items: [
      {
        id: 'prod-mask',
        name: 'حمام كريم وماسك الشعر GO SMOOTH',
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

export const SEED_COSTS = [
  {
    id: 'cost-ads-dec',
    title: 'حملة إعلانات Meta & Instagram — مجموعة GO SMOOTH',
    category: 'ads',
    amount: 420,
    date: '2026-12-18',
    isRecurring: true,
    notes: 'إعلانات ممولة للباقة الكاملة والسيروم',
  },
  {
    id: 'cost-pack-dec',
    title: 'تغليف فاخر وصناديق شحن وكروت إهداء',
    category: 'packaging',
    amount: 165,
    date: '2026-12-19',
    isRecurring: false,
    notes: 'كراتين بيوفيرا + ورق حماية + شريط هدايا',
  },
  {
    id: 'cost-ship-subsidy',
    title: 'تكلفة الشحن المجاني ودعم التوصيل للمحافظات',
    category: 'shipping',
    amount: 110,
    date: '2026-12-20',
    isRecurring: false,
    notes: 'فرق شركة الشحن للطلبات المشمولة بالشحن المجاني',
  },
];

export const SEED_ACTIVITY_LOGS = [
  {
    id: 'log-1',
    timestamp: '2026-12-20T09:30:00.000Z',
    actor: 'Super Admin',
    entity: 'order',
    action: 'تأكيد طلب',
    summary: 'تمت الموافقة على الطلب PV-1004 وخصم المخزون تلقائياً',
    oldValue: 'قيد المراجعة',
    newValue: 'تم التأكيد',
  },
  {
    id: 'log-2',
    timestamp: '2026-12-19T16:45:00.000Z',
    actor: 'Super Admin',
    entity: 'product',
    action: 'تحديث سعر',
    summary: 'تعديل سعر سيروم الشعر GO SMOOTH',
    oldValue: '420 ج.م',
    newValue: '390 ج.م',
  },
  {
    id: 'log-3',
    timestamp: '2026-12-18T17:10:00.000Z',
    actor: 'Super Admin',
    entity: 'order',
    action: 'شحن طلب',
    summary: 'تحديث حالة الطلب PV-1001 إلى تم الشحن',
    oldValue: 'تم التأكيد',
    newValue: 'تم الشحن',
  },
];

export const SEED_REVIEWS = [
  {
    id: 'rev-1',
    name: 'د. هاجر السعيد',
    city: 'القاهرة — المعادي',
    rating: 5,
    product: 'مجموعة GO SMOOTH الكاملة',
    text: 'مجموعة GO SMOOTH فرقت مع شعري من أول أسبوع! النعومة واللمعان خياليين وعطر المسك الأبيض ثابت في الشعر لأيام.',
    verified: true,
    date: 'منذ أسبوع',
  },
  {
    id: 'rev-2',
    name: 'نادين الشافعي',
    city: 'الإسكندرية',
    rating: 5,
    product: 'سيروم الشعر GO SMOOTH',
    text: 'أخف سيروم جربته! مش بيدهنن نهائياً وبيطفي الهيشان في ثواني وبيحمي الأطراف من التقصف والحرارة.',
    verified: true,
    date: 'منذ أسبوعين',
  },
  {
    id: 'rev-3',
    name: 'ميادة الجندي',
    city: 'الجيزة — الشيخ زايد',
    rating: 5,
    product: 'حمام كريم GO SMOOTH',
    text: 'شعري كان مجهد جداً من الصبغة، وحمام الكريم رجّعله طراوة ولمعة رهيبة من أول استخدام والعبوة 500 مل كبيرة جداً.',
    verified: true,
    date: 'منذ 3 أسابيع',
  },
  {
    id: 'rev-4',
    name: 'فرح مصطفى',
    city: 'المنصورة',
    rating: 5,
    product: 'شامبو وبلسم GO SMOOTH',
    text: 'الشامبو بينضف بلطف من غير ما ينشّف الشعر، والبلسم بيفك التشابك فوراً. التغليف راقي جداً والتوصيل سريع.',
    verified: true,
    date: 'منذ شهر',
  },
];

export const SEED_FAQS = [
  {
    id: 'faq-1',
    question: 'هل مجموعة GO SMOOTH مناسبة للشعر المعالج بالبروتين أو المصبوغ؟',
    answer:
      'نعم بالتأكيد! جميع منتجات Piovera GO SMOOTH مصممة لجميع أنواع الشعر وخالية من السلفات القاسية والبارابين، مما يجعلها مثالية للحفاظ على نتائج البروتين وثبات الصبغة.',
  },
  {
    id: 'faq-2',
    question: 'ما هو حجم عبوات مجموعة GO SMOOTH؟',
    answer:
      'عبوات الشامبو والبلسم وحمام الكريم تأتي بحجم عائلي كبير 500 مل لتكفيكِ لفترة طويلة، وسيروم الشعر يأتي بحجم 100 مل بضغاط عملي.',
  },
  {
    id: 'faq-3',
    question: 'كيف يتم تأكيد الطلب والدفع عبر إنستاباي أو فودافون كاش؟',
    answer:
      'بعد اختيار المنتجات وإدخال بيانات الشحن، ستظهر لكِ بيانات الحساب الرسمي لـ PIOVERA مع زر نسخ سريع. بعد التحويل ترفعين صورة الإيصال داخل النموذج ليتم مراجعته وتأكيده خلال ساعات قليلة.',
  },
  {
    id: 'faq-4',
    question: 'كم تستغرق مدة الشحن لجميع محافظات مصر؟',
    answer:
      'يصل الطلب داخل القاهرة والجيزة خلال 1 إلى 2 يوم عمل من تأكيد الدفع، وللإسكندرية والدلتا خلال 2 إلى 3 أيام عمل، وللصعيد والمحافظات الحدودية خلال 3 إلى 4 أيام عمل.',
  },
];
