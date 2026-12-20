// Mock receipt SVGs encoded as data URIs so Admin receipt preview & zoom work immediately out of the box.
const createMockReceiptSvg = ({ provider, amount, sender, receiver, refCode, date }) => {
  const accent = provider === 'instapay' ? '#5E3B8C' : '#C81E1E';
  const title = provider === 'instapay' ? 'InstaPay — تأكيد تحويل ناجح' : 'Vodafone Cash — إيصال تحويل';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="720" viewBox="0 0 520 720">
    <rect width="520" height="720" rx="28" fill="#FAF8F5"/>
    <rect x="0" y="0" width="520" height="140" rx="28" fill="${accent}"/>
    <rect x="0" y="110" width="520" height="30" fill="${accent}"/>
    <circle cx="260" cy="70" r="30" fill="rgba(255,255,255,0.18)"/>
    <path d="M247 70 L257 80 L275 60" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="260" y="122" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="20" font-weight="bold">${title}</text>
    <rect x="34" y="170" width="452" height="115" rx="18" fill="#FFFFFF" stroke="#E8E1D8" stroke-width="2"/>
    <text x="260" y="206" text-anchor="middle" fill="#7C6A5F" font-family="Arial, sans-serif" font-size="16">المبلغ المحوّل</text>
    <text x="260" y="256" text-anchor="middle" fill="#2A1F1A" font-family="Arial, sans-serif" font-size="40" font-weight="bold">${amount} EGP</text>
    <rect x="34" y="310" width="452" height="310" rx="18" fill="#FFFFFF" stroke="#E8E1D8" stroke-width="2"/>
    <text x="454" y="356" text-anchor="end" fill="#7C6A5F" font-family="Arial, sans-serif" font-size="15">من الحساب / الرقم</text>
    <text x="66" y="356" text-anchor="start" fill="#2A1F1A" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${sender}</text>
    <line x1="56" y1="382" x2="464" y2="382" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="422" text-anchor="end" fill="#7C6A5F" font-family="Arial, sans-serif" font-size="15">إلى المستلم</text>
    <text x="66" y="422" text-anchor="start" fill="#2A1F1A" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${receiver}</text>
    <line x1="56" y1="448" x2="464" y2="448" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="488" text-anchor="end" fill="#7C6A5F" font-family="Arial, sans-serif" font-size="15">رقم العملية المرجعي</text>
    <text x="66" y="488" text-anchor="start" fill="#2A1F1A" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${refCode}</text>
    <line x1="56" y1="514" x2="464" y2="514" stroke="#F0EAE1" stroke-width="1.5"/>
    <text x="454" y="554" text-anchor="end" fill="#7C6A5F" font-family="Arial, sans-serif" font-size="15">التاريخ والوقت</text>
    <text x="66" y="554" text-anchor="start" fill="#2A1F1A" font-family="Arial, sans-serif" font-size="15">${date}</text>
    <rect x="165" y="576" width="190" height="30" rx="15" fill="#E9EFE8"/>
    <text x="260" y="596" text-anchor="middle" fill="#3F6240" font-family="Arial, sans-serif" font-size="14" font-weight="bold">تمت العملية بنجاح ✓</text>
    <text x="260" y="672" text-anchor="middle" fill="#9E8D7F" font-family="Arial, sans-serif" font-size="13">Sample Receipt Preview — Piovera Cosmatics</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const SEED_CATEGORIES = [
  {
    id: 'cat-hydration',
    name: 'ترطيب عميق',
    slug: 'hydration',
    description: 'تركيبات غنية بالكيراتين الطبيعي وزبدة الشيا لإعادة الحيوية والليونة للشعر الجاف.',
    order: 1,
    visible: true,
  },
  {
    id: 'cat-density',
    name: 'تكثيف ومنع التساقط',
    slug: 'density',
    description: 'مستخلصات نباتية مركّزة لتنشيط بصيلات الشعر وتقوية الجذور.',
    order: 2,
    visible: true,
  },
  {
    id: 'cat-repair',
    name: 'علاج التقصف والهيشان',
    slug: 'repair',
    description: 'زيوت وكريمات حريرية تغلّف الشعرة وتمنحها لمعاناً فورياً بدون إثقال.',
    order: 3,
    visible: true,
  },
  {
    id: 'cat-routine',
    name: 'روتين متكامل',
    slug: 'routine',
    description: 'عناية متناغمة من التنظيف اللطيف حتى الحماية واللمسة النهائية.',
    order: 4,
    visible: true,
  },
];

export const SEED_PRODUCTS = [
  {
    id: 'prod-shampoo',
    name: 'شامبو بيوفيرا المجدد الخالي من السلفات',
    englishName: 'Revitalizing Sulfate-Free Shampoo',
    categoryId: 'cat-hydration',
    shortDescription: 'تنظيف لطيف يحافظ على الزيوت الطبيعية ويعيد توازن فروة الرأس من أول غسلة.',
    fullDescription:
      'تركيبة فاخرة خالية تماماً من السلفات والبارابين والسيليكون، مصممة لتنظيف فروة الرأس بعمق ولطف دون تجريد الشعر من رطوبته الأساسية. يحتوي على بروتين الحرير وخلاصة الألوفيرا والبانثينول B5 لتقليل الهيشان ومنح الشعر نعومة مخملية.',
    price: 340,
    oldPrice: 420,
    stock: 28,
    size: '300 مل',
    hairType: 'جميع أنواع الشعر — مثالي للشعر الجاف والمعالج بالبروتين والصبغة',
    ingredients: [
      'بروتين الحرير الطبيعي (Hydrolyzed Silk)',
      'بانثينول برو-فيتامين B5',
      'خلاصة الصبار العضوي (Aloe Vera)',
      'زيت الجوجوبا المعصور على البارد',
      'خالٍ من السلفات والبارابين والسيليكون',
    ],
    usage: [
      'بلّلي الشعر جيداً بالماء الفاتر.',
      'ضعي كمية مناسبة ودلكي فروة الرأس بلطف بأطراف الأصابع لمدة دقيقتين.',
      'اشطفي جيداً وكرري عند الحاجة، ثم استخدمي ماسك بيوفيرا للنتيجة المثالية.',
    ],
    image: '/images/product-shampoo.jpg',
    gallery: ['/images/product-shampoo.jpg', '/images/hero-collection.jpg'],
    badge: 'الأكثر مبيعاً',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 142,
  },
  {
    id: 'prod-serum',
    name: 'إكسير الأرجان والحرير لإصلاح التقصف',
    englishName: 'Argan & Silk Repair Elixir',
    categoryId: 'cat-repair',
    shortDescription: 'سيروم ذهبي خفيف الوزن يغلق الأطراف المتقصفة ويمنح لمعاناً فورياً وحماية من الحرارة.',
    fullDescription:
      'مزيج ملكي من زيت الأرجان المغربي النقي وفيتامين E وزيوت نباتية خفيفة تمتصها الشعرة فوراً دون ملمس دهني. يعالج الهيشان ويحمي الشعر من حرارة الاستشوار والمكواة حتى 230° مئوية، مع عبير شرقي دافئ يدوم طويلاً.',
    price: 460,
    oldPrice: 560,
    stock: 19,
    size: '100 مل',
    hairType: 'الشعر المتقصف، الباهت، والهايش أو المصبوغ',
    ingredients: [
      'زيت الأرجان المغربي العضوي 100%',
      'فيتامين E المضاد للأكسدة',
      'زيت بذور الكاميليا الياباني',
      'إسترات نباتية حريرية للحماية الحرارية',
    ],
    usage: [
      'ضعي 2 إلى 4 قطرات على راحة اليد ووزعيها على الأطراف ومنتصف الشعر الرطب أو الجاف.',
      'مثالي قبل استخدام مجفف الشعر أو كلمسة نهائية للّمعان والتحكم في الهيشان.',
    ],
    image: '/images/product-serum.jpg',
    gallery: ['/images/product-serum.jpg', '/images/hero-collection.jpg'],
    badge: 'تقييم 4.9 ★',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 189,
  },
  {
    id: 'prod-mask',
    name: 'ماسك الكيراتين وزبدة الشيا للترطيب العميق',
    englishName: 'Deep Keratin & Shea Repair Mask',
    categoryId: 'cat-hydration',
    shortDescription: 'جلسة سبا منزلية ترمّم ألياف الشعر التالفة وتعيد المرونة والانسيابية في 10 دقائق.',
    fullDescription:
      'ماسك غني بقوام كريمي مخملي يتغلغل داخل ألياف الشعر الجاف والمتضرر من الصبغات والحرارة ليعيد بناء الروابط الداخلية. يجمع بين الكيراتين النباتي وزبدة الشيا الإفريقية الخام وزيت المكاديميا لنتيجة ملموسة من أول استخدام.',
    price: 490,
    oldPrice: 620,
    stock: 14,
    size: '250 مل',
    hairType: 'الشعر الجاف جداً، التالف، والمجهد حرارياً أو كيميائياً',
    ingredients: [
      'كيراتين نباتي حيوي (Phytokeratin)',
      'زبدة الشيا الخام غير المكررة',
      'زيت المكاديميا المغذي',
      'أحماض أمينية لترميم ألياف الشعر',
    ],
    usage: [
      'بعد غسل الشعر بالشامبو، اعصري الماء الزائد ووزعي الماسك من المنتصف حتى الأطراف.',
      'اتركيه لمدة 10 إلى 15 دقيقة (يفضل تغطية الشعر بفوطة دافئة).',
      'اشطفي جيداً بالماء الفاتر. يُستخدم مرة إلى مرتين أسبوعياً.',
    ],
    image: '/images/product-mask.jpg',
    gallery: ['/images/product-mask.jpg', '/images/hero-collection.jpg'],
    badge: 'ترميم فوري',
    status: 'approved',
    featured: true,
    rating: 4.8,
    reviewsCount: 116,
  },
  {
    id: 'prod-tonic',
    name: 'تونيك الأعشاب الملكي للتكثيف ومنع التساقط',
    englishName: 'Botanical Density Scalp Tonic',
    categoryId: 'cat-density',
    shortDescription: 'لوشن فروة رأس مائي غير دهني ينشّط البصيلات ويقلل التساقط ويدعم إنبات البيبي هير.',
    fullDescription:
      'تركيبة مركّزة وسريعة الامتصاص لا تحتاج للشطف، غنية بخلاصة الروزماري الطبيعي والكافيين والبيوتين والنياسيناميد لتحفيز الدورة الدموية في فروة الرأس وإطالة دورة حياة الشعرة وتقليل التساقط الملحوظ خلال 4 إلى 6 أسابيع.',
    price: 520,
    oldPrice: 650,
    stock: 22,
    size: '120 مل',
    hairType: 'الشعر الخفيف، المتساقط، والفراغات الأمامية في فروة الرأس',
    ingredients: [
      'خلاصة إكليل الجبل (Rosemary Extract)',
      'كافيين نشط لتحفيز البصيلات',
      'بيوتين (Vitamin B7) ونياسيناميد',
      'مستخلص الجينسنغ وببتيدات النحاس',
    ],
    usage: [
      'رشي أو وزعي التونيك مباشرة على فروة رأس نظيفة (جافة أو رطبة).',
      'دلّكي فروة الرأس بحركات دائرية لطيفة لمدة 3 دقائق.',
      'يُترك دون شطف. يُستخدم يومياً صباحاً أو مساءً لأفضل نتائج.',
    ],
    image: '/images/product-tonic.jpg',
    gallery: ['/images/product-tonic.jpg', '/images/hero-collection.jpg'],
    badge: 'نتائج خلال 4 أسابيع',
    status: 'approved',
    featured: true,
    rating: 4.9,
    reviewsCount: 164,
  },
  {
    id: 'prod-leavein',
    name: 'كريم ليف-إن المخملي لفك التشابك والنعومة',
    englishName: 'Velvet Detangling Leave-In Cream',
    categoryId: 'cat-routine',
    shortDescription: 'كريم تصفيف يومي خفيف يفك التشابك فوراً ويحافظ على ترطيب الشعر وتحديد التموجات طوال اليوم.',
    fullDescription:
      'الخطوة المثالية بعد الاستحمام لحبس الرطوبة داخل الشعرة ومنع الهيشان حتى في الأجواء الرطبة. يمنح الشعر ملمساً حريرياً وسهولة فائقة في التصفيف دون ترك أي بقايا أو مظهر دهني.',
    price: 380,
    oldPrice: 470,
    stock: 31,
    size: '200 مل',
    hairType: 'الشعر الكيرلي، الويفي، والناعم المعرّض للتشابك والهيشان',
    ingredients: [
      'زيت الأفوكادو وزيت اللوز الحلو',
      'هيالورونيك أسيد للترطيب طويل الأمد',
      'خلاصة الشوفان المهدئة',
      'فيتامين E وبرو-فيتامين B5',
    ],
    usage: [
      'ضعي كمية صغيرة على شعر رطب بعد الاستحمام ووزعيها بمشط واسع الأسنان.',
      'صفّفي الشعر كالمعتاد واتركيه يجف طبيعياً أو باستخدام الدفيوزر.',
    ],
    image: '/images/product-leavein.jpg',
    gallery: ['/images/product-leavein.jpg', '/images/hero-collection.jpg'],
    badge: 'ترطيب 48 ساعة',
    status: 'approved',
    featured: false,
    rating: 4.8,
    reviewsCount: 98,
  },
];

export const SEED_BUNDLES = [
  {
    id: 'bundle-royal-5',
    name: 'روتين بيوفيرا الملكي المتكامل (5 منتجات)',
    subtitle: 'التجربة الكاملة من الجذور حتى الأطراف + شحن مجاني فوري',
    description:
      'احصلي على المجموعة الكاملة (الشامبو + الماسك + التونيك + كريم الليف-إن + إكسير الأرجان) بتوفير 25% مع شحن مجاني لجميع المحافظات.',
    productIds: ['prod-shampoo', 'prod-serum', 'prod-mask', 'prod-tonic', 'prod-leavein'],
    price: 1690,
    oldPrice: 2190,
    badge: 'الأكثر توفيراً — خصم 25%',
    highlight: true,
    image: '/images/hero-collection.jpg',
  },
  {
    id: 'bundle-density',
    name: 'مجموعة التكثيف وإيقاف التساقط (3 منتجات)',
    subtitle: 'شامبو خالٍ من السلفات + تونيك الأعشاب الملكي + إكسير الأرجان',
    description:
      'ثلاثية مدروسة لتقوية البصيلات، تقليل التساقط، وحماية الأطراف من التقصف لامتلاء واضح ولمعان صحي.',
    productIds: ['prod-shampoo', 'prod-tonic', 'prod-serum'],
    price: 1140,
    oldPrice: 1320,
    badge: 'وفر 180 ج.م',
    highlight: false,
    image: '/images/product-tonic.jpg',
  },
  {
    id: 'bundle-silk-hydration',
    name: 'مجموعة الترطيب الحريري وعلاج الهيشان (3 منتجات)',
    subtitle: 'ماسك الكيراتين + كريم ليف-إن المخملي + إكسير الأرجان',
    description:
      'الحل السريع للشعر الجاف والمصبوغ والهايش للحصول على نعومة فائقة وسهولة تصفيف تدوم لأيام.',
    productIds: ['prod-mask', 'prod-leavein', 'prod-serum'],
    price: 1150,
    oldPrice: 1330,
    badge: 'وفر 180 ج.م',
    highlight: false,
    image: '/images/product-mask.jpg',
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
  freeShippingThreshold: 1500,
  payment: {
    vodafoneCashNumber: '01028491560',
    vodafoneCashName: 'Piovera Cosmatics — محفظة بيوفيرا',
    instaPayHandle: 'piovera.cosmatics@instapay',
    instaPayNumber: '01028491560',
    instaPayName: 'Piovera Cosmatics Egypt',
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
    description: 'خصم 10% على جميع المنتجات والباقات',
  },
  {
    id: 'cpn-2',
    code: 'SILK50',
    type: 'fixed',
    value: 50,
    minOrder: 600,
    active: true,
    expiresAt: '2027-06-30',
    usageCount: 9,
    description: 'خصم فوري 50 ج.م للطلبات فوق 600 ج.م',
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
        id: 'bundle-royal-5',
        name: 'روتين بيوفيرا الملكي المتكامل (5 منتجات)',
        price: 1690,
        quantity: 1,
        image: '/images/hero-collection.jpg',
        isBundle: true,
        bundleProductIds: ['prod-shampoo', 'prod-serum', 'prod-mask', 'prod-tonic', 'prod-leavein'],
      },
    ],
    subtotal: 1690,
    discount: 169,
    couponCode: 'PIOVERA10',
    shippingFee: 0,
    total: 1521,
    payment: {
      method: 'instapay',
      senderIdentifier: 'nourhan.manshawy@instapay',
      receiptImage: createMockReceiptSvg({
        provider: 'instapay',
        amount: '1,521',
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
        id: 'prod-tonic',
        name: 'تونيك الأعشاب الملكي للتكثيف ومنع التساقط',
        price: 520,
        quantity: 1,
        image: '/images/product-tonic.jpg',
      },
      {
        id: 'prod-serum',
        name: 'إكسير الأرجان والحرير لإصلاح التقصف',
        price: 460,
        quantity: 1,
        image: '/images/product-serum.jpg',
      },
    ],
    subtotal: 980,
    discount: 98,
    couponCode: 'PIOVERA10',
    shippingFee: 60,
    total: 942,
    payment: {
      method: 'instapay',
      senderIdentifier: 'salma.tarek@instapay',
      receiptImage: createMockReceiptSvg({
        provider: 'instapay',
        amount: '942',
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
        id: 'prod-mask',
        name: 'ماسك الكيراتين وزبدة الشيا للترطيب العميق',
        price: 490,
        quantity: 1,
        image: '/images/product-mask.jpg',
      },
      {
        id: 'prod-shampoo',
        name: 'شامبو بيوفيرا المجدد الخالي من السلفات',
        price: 340,
        quantity: 1,
        image: '/images/product-shampoo.jpg',
      },
      {
        id: 'prod-leavein',
        name: 'كريم ليف-إن المخملي لفك التشابك والنعومة',
        price: 380,
        quantity: 1,
        image: '/images/product-leavein.jpg',
      },
    ],
    subtotal: 1210,
    discount: 0,
    couponCode: '',
    shippingFee: 70,
    total: 1280,
    payment: {
      method: 'vodafone_cash',
      senderIdentifier: '01094827163',
      receiptImage: createMockReceiptSvg({
        provider: 'vodafone_cash',
        amount: '1,280',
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
        name: 'إكسير الأرجان والحرير لإصلاح التقصف',
        price: 460,
        quantity: 2,
        image: '/images/product-serum.jpg',
      },
    ],
    subtotal: 920,
    discount: 50,
    couponCode: 'SILK50',
    shippingFee: 75,
    total: 945,
    payment: {
      method: 'vodafone_cash',
      senderIdentifier: '01055112233',
      receiptImage: createMockReceiptSvg({
        provider: 'vodafone_cash',
        amount: '945',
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
        id: 'prod-tonic',
        name: 'تونيك الأعشاب الملكي للتكثيف ومنع التساقط',
        price: 520,
        quantity: 1,
        image: '/images/product-tonic.jpg',
      },
    ],
    subtotal: 520,
    discount: 0,
    couponCode: '',
    shippingFee: 60,
    total: 580,
    payment: {
      method: 'vodafone_cash',
      senderIdentifier: '01011229988',
      receiptImage: createMockReceiptSvg({
        provider: 'vodafone_cash',
        amount: '500',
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
    summary: 'تعديل سعر إكسير الأرجان والحرير لإصلاح التقصف',
    oldValue: '490 ج.م',
    newValue: '460 ج.م',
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
    product: 'روتين بيوفيرا الملكي المتكامل',
    text: 'بعد شهر واحد من الالتزام بالروتين الكامل، التساقط قلّ بنسبة ملحوظة جداً ولمعة شعري رجعت كأني لسه خارجة من صالون متخصص. الريحة فخمة جداً وتثبت لأيام!',
    verified: true,
    date: 'منذ أسبوع',
  },
  {
    id: 'rev-2',
    name: 'نادين الشافعي',
    city: 'الإسكندرية',
    rating: 5,
    product: 'إكسير الأرجان والحرير',
    text: 'أخف سيروم جربته في حياتي! مش بيدهنن الشعر نهائياً وبيطفي الهيشان في ثواني. استخدمته قبل المكواة وفرق معايا جداً في نعومة الأطراف.',
    verified: true,
    date: 'منذ أسبوعين',
  },
  {
    id: 'rev-3',
    name: 'ميادة الجندي',
    city: 'الجيزة — الشيخ زايد',
    rating: 5,
    product: 'تونيك الأعشاب الملكي للتكثيف',
    text: 'كان عندي فراغات واضحة من قدام بعد الولادة، ومع استخدام التونيك يومياً بدأت ألاحظ بيبي هير جديد بعد 5 أسابيع. قوامه مائي مريح ومش محتاج غسيل.',
    verified: true,
    date: 'منذ 3 أسابيع',
  },
  {
    id: 'rev-4',
    name: 'فرح مصطفى',
    city: 'المنصورة',
    rating: 5,
    product: 'ماسك الكيراتين وزبدة الشيا',
    text: 'شعري كان مجهد جداً من الصبغة، ومن أول مرة استخدمت الماسك حسيت بفرق فوري في الطراوة وسهولة التسريح. التغليف كمان راقي جداً ووصلني بسرعة.',
    verified: true,
    date: 'منذ شهر',
  },
];

export const SEED_FAQS = [
  {
    id: 'faq-1',
    question: 'هل منتجات بيوفيرا مناسبة للشعر المعالج بالبروتين أو المصبوغ؟',
    answer:
      'نعم بالتأكيد! جميع تركيبات Piovera Cosmatics خالية تماماً من السلفات والبارابين والسيليكون القاسي، مما يجعلها آمنة ومثالية للحفاظ على نتائج البروتين والكيراتين وثبات لون الصبغة لأطول فترة ممكنة.',
  },
  {
    id: 'faq-2',
    question: 'متى تظهر نتائج تونيك التكثيف ومنع التساقط؟',
    answer:
      'تلاحظ أغلب عميلاتنا انخفاضاً واضحاً في معدل التساقط خلال أول 3 إلى 4 أسابيع من الاستخدام اليومي المنتظم، بينما يبدأ ظهور الشعر الجديد (البيبي هير) وزيادة الكثافة الملحوظة بين الأسبوع السادس والثامن.',
  },
  {
    id: 'faq-3',
    question: 'كيف يتم تأكيد الطلب والدفع عبر InstaPay أو Vodafone Cash؟',
    answer:
      'بعد اختيار المنتجات وإدخال بيانات الشحن، ستظهر لكِ بيانات الحساب الرسمي لـ Piovera Cosmatics مع زر نسخ سريع. بعد إتمام التحويل، ترفعين صورة إيصال التحويل مباشرة داخل نموذج الطلب، ليتم مراجعته من فريقنا وتأكيده خلال ساعات قليلة مع كود تتبع فوري.',
  },
  {
    id: 'faq-4',
    question: 'كم تستغرق مدة الشحن لجميع محافظات مصر؟',
    answer:
      'يصل الطلب داخل القاهرة والجيزة خلال 1 إلى 2 يوم عمل من تأكيد الدفع، وللإسكندرية والدلتا ومدن القناة خلال 2 إلى 3 أيام عمل، وللصعيد والمحافظات الحدودية خلال 3 إلى 4 أيام عمل.',
  },
  {
    id: 'faq-5',
    question: 'كيف أختار بين شراء منتج واحد أو الروتين المتكامل؟',
    answer:
      'إذا كنتِ تستهدفين مشكلة محددة مثل التقصف فقط يمكنكِ البدء بإكسير الأرجان أو الماسك، أما للحصول على تحول شامل وسريع من الفروة حتى الأطراف فننصح بروتين بيوفيرا الملكي (5 منتجات) لأنه يوفر 25% مع شحن مجاني فوري.',
  },
];
