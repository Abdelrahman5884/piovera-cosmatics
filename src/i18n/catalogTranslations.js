export const GOVERNORATES_EN = {
  'القاهرة': 'Cairo',
  'الجيزة': 'Giza',
  'الإسكندرية': 'Alexandria',
  'القليوبية': 'Qalyubia',
  'الشرقية': 'Sharqia',
  'الدقهلية': 'Dakahlia',
  'الغربية': 'Gharbia',
  'المنوفية': 'Monufia',
  'البحيرة': 'Beheira',
  'دمياط': 'Damietta',
  'بورسعيد': 'Port Said',
  'الإسماعيلية': 'Ismailia',
  'السويس': 'Suez',
  'الفيوم': 'Fayoum',
  'بني سويف': 'Beni Suef',
  'المنيا': 'Minya',
  'أسيوط': 'Asyut',
  'سوهاج': 'Sohag',
  'قنا': 'Qena',
  'الأقصر': 'Luxor',
  'أسوان': 'Aswan',
  'البحر الأحمر': 'Red Sea',
  'مطروح': 'Matrouh',
  'جنوب سيناء': 'South Sinai',
};

export const CATEGORIES_EN = {
  'cat-cleanse': {
    name: 'Cleanse & Nourish',
    description: 'Deep, gentle cleansing for hair and scalp with instant nourishment.',
  },
  'cat-hydration': {
    name: 'Deep Hydration',
    description: 'Intensive hydration that restores softness and vitality to dry, damaged hair.',
  },
  'cat-repair': {
    name: 'Repair & Restore',
    description: 'Intensive restorative treatment for damaged and split hair from root to tip.',
  },
  'cat-shine': {
    name: 'Shine & Protection',
    description: 'Natural radiance and complete protection for hair ends against split ends and heat.',
  },
};

export const CATEGORIES_BY_AR_NAME = {
  'تنظيف وتغذية': CATEGORIES_EN['cat-cleanse'],
  'ترطيب عميق': CATEGORIES_EN['cat-hydration'],
  'إصلاح وترميم': CATEGORIES_EN['cat-repair'],
  'لمعان وحماية': CATEGORIES_EN['cat-shine'],
};

export const PRODUCTS_EN = {
  'prod-shampoo': {
    name: 'GO SMOOTH Hair Shampoo',
    shortDescription:
      'Deep cleansing, nourishment & hair repair infused with luxury White Musk fragrance — suitable for all hair types.',
    fullDescription:
      'Piovera GO SMOOTH Hair Shampoo (family-size 500 ml) is formulated with Nourishing & Repair Care to deeply yet gently cleanse the scalp and hair without drying, leaving a long-lasting White Musk fragrance.',
    size: '500 ml',
    hairType: 'All Hair Types — ideal for dry & damaged hair',
    badge: '500 ml • White Musk',
    ingredients: [
      'Nourishing & Repair Care formula for strength and restoration',
      'Signature luxury White Musk Fragrance',
      'Gentle hydrating agents that preserve hair softness',
      'Free from harsh sulfates and parabens',
    ],
    usage: [
      'Wet hair thoroughly with lukewarm water.',
      'Apply an appropriate amount and gently massage scalp and hair for 2 minutes.',
      'Rinse well and follow with GO SMOOTH Conditioner or Hair Treatment Mask.',
    ],
  },
  'prod-conditioner': {
    name: 'GO SMOOTH Hair Conditioner',
    shortDescription:
      'Deep hydration and repair for dry, damaged hair with vibrant shine — infused with White Musk.',
    fullDescription:
      'Piovera GO SMOOTH Hair Conditioner (500 ml) features our Deep Hydration & Hair Repair complex from roots to ends. Instantly detangles, deeply moisturizes, and restores elasticity and radiance with a lasting White Musk scent.',
    size: '500 ml',
    hairType: 'All Hair Types — especially dry & damaged hair',
    badge: 'Deep Hydration',
    ingredients: [
      'Deep Hydration Complex for intense moisture',
      'Restorative agents that repair damaged hair fibers',
      'Signature White Musk Fragrance',
      'Smoothing detanglers that tame frizz and flyaways',
    ],
    usage: [
      'After washing with GO SMOOTH Shampoo, distribute evenly from mid-length to ends.',
      'Leave on for 3 to 5 minutes so moisture penetrates deep into each strand.',
      'Rinse thoroughly with lukewarm water for instant silkiness.',
    ],
  },
  'prod-mask': {
    name: 'GO SMOOTH Hair Treatment Mask',
    shortDescription:
      'Intensive repair and deep nourishment for dry, damaged hair with instant silkiness and shine.',
    fullDescription:
      'Piovera GO SMOOTH Hair Treatment Mask (500 ml) boasts a rich creamy texture delivering Deep Nourishment for dry and damaged strands. Repairs weakened fibers, calms frizz, and restores silky flow and shine from the first session.',
    size: '500 ml',
    hairType: 'Dry, damaged & color-treated hair',
    badge: 'Intensive Repair',
    ingredients: [
      'Deep Nourishment Formula for rich replenishment',
      'Repair actives targeting breakage and split ends',
      'Ultra-softening botanical butters and hydrating oils',
      'Signature luxury White Musk Fragrance',
    ],
    usage: [
      'Apply to clean, damp hair after shampooing from mid-length to ends.',
      'Leave on for 10 to 15 minutes for deep nourishment and repair.',
      'Rinse well with lukewarm water; use once or twice weekly.',
    ],
  },
  'prod-serum': {
    name: 'GO SMOOTH Hair Serum',
    shortDescription:
      'Natural shine, split-end reduction, and heat protection with weightless nourishment.',
    fullDescription:
      'Piovera GO SMOOTH Hair Serum (100 ml) delivers lightweight, fast-absorbing Nourishing & Repair Care. Gives instant natural shine, seals split ends, and shields hair from styling heat and humidity with lasting White Musk aroma.',
    size: '100 ml',
    hairType: 'All Hair Types — ideal for split ends & frizzy hair',
    badge: 'Shine & Shield',
    ingredients: [
      'Featherlight silk oils for Nourishing & Repair Care',
      'Protective shield for hair ends against split ends and heat',
      'Vitamin E for natural luster and frizz control',
      'Signature White Musk Fragrance',
    ],
    usage: [
      'Dispense 2 to 3 pumps onto palms and smooth over mid-lengths and ends.',
      'Use on damp hair after showering or on dry hair before styling.',
    ],
  },
};

export const BUNDLES_EN = {
  'bundle-gosmooth-full': {
    name: 'Complete PIOVERA GO SMOOTH Collection (4 Products)',
    subtitle: 'Cleanse + Hydrate + Repair + Shine — White Musk scent + Free Shipping',
    description:
      'Complete luxury care for healthier, silkier, shinier hair: Shampoo 500ml + Conditioner 500ml + Hair Mask 500ml + Serum 100ml at a special bundle price with free nationwide shipping.',
    badge: 'Save 280 EGP',
  },
  'bundle-repair-duo': {
    name: 'Repair & Shine Duo (Treatment Mask + Serum)',
    subtitle: 'Intensive damage repair + split-end shield & instant glow',
    description:
      'Ideal for dry and split hair to restore softness, manageability, and healthy shine from the very first week.',
    badge: 'Save 90 EGP',
  },
  'bundle-daily-wash': {
    name: 'Daily Wash Duo (Shampoo 500ml + Conditioner 500ml)',
    subtitle: 'Gentle deep cleansing & balanced daily hydration in White Musk',
    description:
      'Generous 500 ml salon-size bottles that gently cleanse and keep hair deeply hydrated all day.',
    badge: 'Save 80 EGP',
  },
};

export const ITEM_NAMES_BY_AR = {
  'شامبو الشعر GO SMOOTH': 'GO SMOOTH Hair Shampoo',
  'بلسم الشعر GO SMOOTH': 'GO SMOOTH Hair Conditioner',
  'حمام كريم وماسك الشعر GO SMOOTH': 'GO SMOOTH Hair Treatment Mask',
  'سيروم الشعر GO SMOOTH': 'GO SMOOTH Hair Serum',
  'مجموعة PIOVERA GO SMOOTH الكاملة (4 منتجات)': 'Complete PIOVERA GO SMOOTH Collection (4 Products)',
  'ثنائي الإصلاح واللمعان (حمام كريم + سيروم)': 'Repair & Shine Duo (Treatment Mask + Serum)',
  'ثنائي الغسيل اليومي (شامبو 500مل + بلسم 500مل)': 'Daily Wash Duo (Shampoo 500ml + Conditioner 500ml)',
};

export const REVIEWS_EN = {
  'rev-1': {
    name: 'Dr. Hagar El-Saeed',
    city: 'Cairo — Maadi',
    product: 'Complete GO SMOOTH Collection',
    text: 'The GO SMOOTH collection transformed my hair in the very first week! Incredible softness and shine, and the White Musk scent stays in my hair for days.',
    date: '1 week ago',
  },
  'rev-2': {
    name: 'Nadine El-Shafei',
    city: 'Alexandria',
    product: 'GO SMOOTH Hair Serum',
    text: 'The lightest serum I have ever tried! Never feels greasy, calms frizz in seconds, and protects my ends from split ends and styling heat.',
    date: '2 weeks ago',
  },
  'rev-3': {
    name: 'Mayada El-Gendy',
    city: 'Giza — Sheikh Zayed',
    product: 'GO SMOOTH Hair Mask',
    text: 'My hair was severely stressed from coloring, and the Hair Mask brought back unbelievable softness and glow from the first use—plus the 500 ml jar is huge.',
    date: '3 weeks ago',
  },
  'rev-4': {
    name: 'Farah Mostafa',
    city: 'Mansoura',
    product: 'GO SMOOTH Shampoo & Conditioner',
    text: 'The shampoo cleanses gently without drying my scalp, and the conditioner detangles instantly. Super luxury packaging and fast delivery.',
    date: '1 month ago',
  },
};

const REVIEWS_BY_AR_NAME = {
  'د. هاجر السعيد': REVIEWS_EN['rev-1'],
  'نادين الشافعي': REVIEWS_EN['rev-2'],
  'ميادة الجندي': REVIEWS_EN['rev-3'],
  'فرح مصطفى': REVIEWS_EN['rev-4'],
};

export const FAQS_EN = {
  'faq-1': {
    question: 'Is the GO SMOOTH collection safe for protein-treated or colored hair?',
    answer:
      'Absolutely! All Piovera GO SMOOTH products are designed for all hair types and are free from harsh sulfates and parabens, making them ideal for preserving protein treatments and hair color.',
  },
  'faq-2': {
    question: 'What are the bottle sizes in the GO SMOOTH collection?',
    answer:
      'The Shampoo, Conditioner, and Hair Treatment Mask come in generous 500 ml family-size bottles to last for months, while the Hair Serum comes in a practical 100 ml pump bottle.',
  },
  'faq-3': {
    question: 'How do I confirm my order and pay via InstaPay or Vodafone Cash?',
    answer:
      'After choosing your items and entering your shipping details, you will see PIOVERA’s official payment details with a quick copy button. Simply transfer and upload the transfer receipt screenshot in checkout for swift verification within hours.',
  },
  'faq-4': {
    question: 'How long does delivery take across Egypt?',
    answer:
      'Orders arrive in Cairo & Giza within 1–2 business days after payment confirmation, Alexandria & Delta within 2–3 business days, and Upper Egypt & coastal governorates within 3–4 business days.',
  },
};

const FAQS_BY_AR_QUESTION = {
  'هل مجموعة GO SMOOTH مناسبة للشعر المعالج بالبروتين أو المصبوغ؟': FAQS_EN['faq-1'],
  'ما هو حجم عبوات مجموعة GO SMOOTH؟': FAQS_EN['faq-2'],
  'كيف يتم تأكيد الطلب والدفع عبر إنستاباي أو فودافون كاش؟': FAQS_EN['faq-3'],
  'كم تستغرق مدة الشحن لجميع محافظات مصر؟': FAQS_EN['faq-4'],
};

export function localizeSizeText(size, lang) {
  if (!size || lang !== 'en') return size || '';
  return String(size).replace(/مل/g, 'ml').replace(/جم/g, 'g');
}

export function localizeGovernorateName(name, lang) {
  if (!name || lang !== 'en') return name || '';
  return GOVERNORATES_EN[String(name).trim()] || name;
}

export function localizeItemName(name, lang, itemId = '') {
  if (!name || lang !== 'en') return name || '';
  if (itemId && PRODUCTS_EN[itemId]?.name) return PRODUCTS_EN[itemId].name;
  if (itemId && BUNDLES_EN[itemId]?.name) return BUNDLES_EN[itemId].name;
  return ITEM_NAMES_BY_AR[String(name).trim()] || name;
}

export function localizeProductObj(product, lang) {
  if (!product || lang !== 'en') return product;
  const key = product.code || product.id;
  const tr = PRODUCTS_EN[key];
  if (tr) {
    return {
      ...product,
      name: tr.name,
      shortDescription: tr.shortDescription,
      fullDescription: tr.fullDescription,
      size: tr.size,
      hairType: tr.hairType,
      badge: tr.badge,
      ingredients: tr.ingredients,
      usage: tr.usage,
    };
  }
  return {
    ...product,
    name: product.englishName || product.name,
    size: localizeSizeText(product.size, lang),
  };
}

export function localizeCategoryObj(category, lang) {
  if (!category || lang !== 'en') return category;
  const key = category.code || category.id;
  const tr = CATEGORIES_EN[key] || CATEGORIES_BY_AR_NAME[String(category.name || '').trim()];
  if (!tr) return category;
  return {
    ...category,
    name: tr.name,
    description: tr.description,
  };
}

export function localizeBundleObj(bundle, lang) {
  if (!bundle || lang !== 'en') return bundle;
  const key = bundle.code || bundle.id;
  const tr = BUNDLES_EN[key];
  if (!tr) {
    const savingsMatch = /وفر\s+(\d+)/.exec(bundle.badge || '');
    return {
      ...bundle,
      badge: savingsMatch ? `Save ${savingsMatch[1]} EGP` : bundle.badge,
    };
  }
  return {
    ...bundle,
    name: tr.name,
    subtitle: tr.subtitle,
    description: tr.description,
    badge: tr.badge,
  };
}

export function localizeReviewObj(review, lang) {
  if (!review || lang !== 'en') return review;
  const tr = REVIEWS_EN[review.id] || REVIEWS_BY_AR_NAME[String(review.name || '').trim()];
  if (!tr) return review;
  return {
    ...review,
    name: tr.name,
    city: tr.city,
    product: tr.product,
    text: tr.text,
    date: tr.date,
  };
}

export function localizeFaqObj(faq, lang) {
  if (!faq || lang !== 'en') return faq;
  const tr = FAQS_EN[faq.id] || FAQS_BY_AR_QUESTION[String(faq.question || '').trim()];
  if (!tr) return faq;
  return {
    ...faq,
    question: tr.question,
    answer: tr.answer,
  };
}
