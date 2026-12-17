const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SEED_ASSETS_DIR = path.resolve(__dirname, '../uploads/seed');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createSvgImage(filename, { title, subtitle, bg1, bg2, accent, badge }) {
  ensureDir(SEED_ASSETS_DIR);

  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);
  const safeBadge = escapeXml(badge);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="800" y2="600" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="50%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <rect width="800" height="600" fill="url(#glow)"/>
  <circle cx="660" cy="110" r="140" fill="${accent}" fill-opacity="0.08"/>
  <circle cx="140" cy="490" r="170" fill="${accent}" fill-opacity="0.08"/>
  <rect x="230" y="130" width="340" height="240" rx="28" fill="#ffffff" fill-opacity="0.08" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="275" y="168" width="250" height="164" rx="18" fill="${accent}" fill-opacity="0.18"/>
  <circle cx="400" cy="250" r="54" fill="${accent}" fill-opacity="0.9"/>
  <path d="M380 250 L396 266 L424 234" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="64" y="48" width="180" height="34" rx="17" fill="${accent}" fill-opacity="0.22"/>
  <text x="154" y="70" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#ffffff" letter-spacing="1">${safeBadge}</text>
  <text x="400" y="452" text-anchor="middle" direction="rtl" font-family="system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif" font-size="30" font-weight="700" fill="#ffffff">${safeTitle}</text>
  <text x="400" y="492" text-anchor="middle" direction="rtl" font-family="system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif" font-size="17" font-weight="500" fill="#cbd5e1">${safeSubtitle}</text>
</svg>`;

  fs.writeFileSync(path.join(SEED_ASSETS_DIR, filename), svg, 'utf8');
  return `/uploads/seed/${filename}`;
}

const CATEGORIES = [
  {
    name: 'إلكترونيات',
    slug: 'electronics',
    description: 'لابتوبات وشاشات وتابلت وكاميرات ويب — كل احتياجات الكمبيوتر والدراسة.',
    palette: { bg1: '#0f172a', bg2: '#1e293b', accent: '#38bdf8' },
  },
  {
    name: 'صوتيات وساعات',
    slug: 'audio-wearables',
    description: 'هيدفون وإيربودز وسماعات بلوتوث وساعات ذكية للاستخدام اليومي.',
    palette: { bg1: '#1e1b4b', bg2: '#312e81', accent: '#a855f7' },
  },
  {
    name: 'مكتب ومنزل',
    slug: 'home-workspace',
    description: 'كيبورد وماوس وإضاءة مكتب ومستلزمات تخلي مكان شغلك مرتاح.',
    palette: { bg1: '#064e3b', bg2: '#0f766e', accent: '#34d399' },
  },
  {
    name: 'شنط وأزياء',
    slug: 'fashion-bags',
    description: 'شنط ظهر وكروس وهوديز وكفرات لابتوب بستايل بسيط وعملي.',
    palette: { bg1: '#3f1d2b', bg2: '#701a3c', accent: '#fb7185' },
  },
  {
    name: 'إكسسوارات وشواحن',
    slug: 'accessories',
    description: 'شواحن سريعة ووصلات USB-C ودوكات وستاندات شحن لاسلكي.',
    palette: { bg1: '#27272a', bg2: '#3f3f46', accent: '#f59e0b' },
  },
  {
    name: 'رياضة وعناية',
    slug: 'fitness-lifestyle',
    description: 'زمزميات وسجادات يوغا وأجهزة مساج ومعدات رياضية للبيت.',
    palette: { bg1: '#172554', bg2: '#1d4ed8', accent: '#60a5fa' },
  },
];

const PRODUCTS = [
  // إلكترونيات (4)
  {
    name: 'لابتوب إيروبوك برو 14 بوصة',
    short: 'إيروبوك برو 14',
    slug: 'aerobook-pro-14-laptop',
    categorySlug: 'electronics',
    price: 42999,
    stock: 12,
    featured: true,
    description:
      'لابتوب خفيف بشاشة 2.8K مقاس 14 بوصة، رام 16 جيجا، هارد SSD 512 جيجا، وبطارية تكفي 15 ساعة — مناسب للمذاكرة والتصميم والشغل اليومي.',
  },
  {
    name: 'شاشة فيوكور 27 بوصة 4K',
    short: 'شاشة فيوكور 27"',
    slug: 'viewcore-27-4k-ips-monitor',
    categorySlug: 'electronics',
    price: 14500,
    stock: 16,
    featured: true,
    description:
      'شاشة 27 بوصة بدقة 4K وتغطية ألوان 99% sRGB، بتدعم توصيل USB-C بقدرة 65 واط، وستاند قابل للتعديل في الارتفاع.',
  },
  {
    name: 'تابلت سليتباد 11 بوصة',
    short: 'تابلت سليتباد 11',
    slug: 'slatepad-11-creator-tablet',
    categorySlug: 'electronics',
    price: 18750,
    stock: 20,
    featured: false,
    description:
      'تابلت ألومنيوم خفيف بشاشة 120 هرتز وأربع سماعات ستيريو، وبيشتغل مع قلم بتأخير منخفض للرسم وتدوين الملاحظات.',
  },
  {
    name: 'كاميرا ويب بيكسل كام 4K',
    short: 'كاميرا بيكسل كام',
    slug: 'pixelcam-4k-streaming-webcam',
    categorySlug: 'electronics',
    price: 3250,
    stock: 30,
    featured: false,
    description:
      'كاميرا 4K بتركيز تلقائي ومايك مزدوج لعزل الضوضاء، وتصحيح إضاءة منخفضة، وغطاء خصوصية مدمج.',
  },

  // صوتيات وساعات (4)
  {
    name: 'هيدفون بلس ANC لاسلكي',
    short: 'هيدفون بلس ANC',
    slug: 'pulseanc-wireless-headphones',
    categorySlug: 'audio-wearables',
    price: 6800,
    stock: 24,
    featured: true,
    description:
      'هيدفون فوق الأذن بخاصية إلغاء ضوضاء هجينة، بطارية 40 ساعة، بلوتوث 5.3 بوصلتين في نفس الوقت، ووسادات إسفنج مريحة.',
  },
  {
    name: 'إيربودز ستوديو برو',
    short: 'إيربودز ستوديو برو',
    slug: 'airbuds-studio-pro-earbuds',
    categorySlug: 'audio-wearables',
    price: 4200,
    stock: 35,
    featured: true,
    description:
      'إيربودز لاسلكية بوضع شفافية تكيفي وصوت مكاني، ومقاومة للعرق IPX5، وعلبة شحن لاسلكي.',
  },
  {
    name: 'ساعة كرونوفيت S3 الذكية',
    short: 'ساعة كرونوفيت S3',
    slug: 'chronofit-s3-smartwatch',
    categorySlug: 'audio-wearables',
    price: 5400,
    stock: 18,
    featured: false,
    description:
      'ساعة ذكية بشاشة AMOLED وتتبع GPS ونبضات القلب وتحليل النوم، بطارية تدوم 10 أيام وأحزمة قابلة للتغيير.',
  },
  {
    name: 'سبيكر إيكو ميني بلوتوث',
    short: 'سبيكر إيكو ميني',
    slug: 'echomini-portable-bluetooth-speaker',
    categorySlug: 'audio-wearables',
    price: 1950,
    stock: 42,
    featured: false,
    description:
      'سبيكر محمول مقاوم للماء IP67 بصوت 360 درجة وباس قوي، وحلقة حمل مدمجة، وبطارية 16 ساعة تشغيل متواصل.',
  },

  // مكتب ومنزل (4)
  {
    name: 'كيبورد ميكانيكال كي كرافت K75',
    short: 'كيبورد كي كرافت K75',
    slug: 'keycraft-k75-mechanical-keyboard',
    categorySlug: 'home-workspace',
    price: 3600,
    stock: 26,
    featured: true,
    description:
      'كيبورد ميكانيكال لاسلكي بحجم 75% وتبديل سويتشات ساخن، كابات PBT، وإضاءة خلفية بيضاء هادية.',
  },
  {
    name: 'ماوس جلايد برو العمودي',
    short: 'ماوس جلايد برو',
    slug: 'glidepro-ergonomic-vertical-mouse',
    categorySlug: 'home-workspace',
    price: 1450,
    stock: 34,
    featured: false,
    description:
      'ماوس لاسلكي بتصميم عمودي مريح للرسغ، كليكات هادية، حساس دقة 4000 DPI، وشحن سريع USB-C.',
  },
  {
    name: 'لمبة مونيتور لومينا بار',
    short: 'لمبة لومينا بار',
    slug: 'luminabar-monitor-light-bar',
    categorySlug: 'home-workspace',
    price: 1290,
    stock: 28,
    featured: false,
    description:
      'لمبة LED بتتركب فوق الشاشة بدون وهج، بتعتيم متدرج ودرجة حرارة لون من الدافي للبارد.',
  },
  {
    name: 'مفرش مكتب صوف نورديك ديسك',
    short: 'مفرش نورديك ديسك',
    slug: 'nordicdesk-wool-felt-desk-mat',
    categorySlug: 'home-workspace',
    price: 890,
    stock: 50,
    featured: false,
    description:
      'مفرش مكتب 90×40 سم من الصوف الطبيعي بيحمي سطح المكتب ويهدي صوت الكيبورد وينظم مكان الشغل.',
  },

  // شنط وأزياء (4)
  {
    name: 'شنطة ظهر ميتروباك 22 لتر',
    short: 'شنطة ميتروباك 22',
    slug: 'metropack-22l-tech-backpack',
    categorySlug: 'fashion-bags',
    price: 2750,
    stock: 21,
    featured: true,
    description:
      'شنطة ظهر مقاومة للماء بجيب مبطن للابتوب 16 بوصة، جيب مخفي للمستندات، وظهر شبكي مبطن مريح.',
  },
  {
    name: 'كفر لابتوب فانجارد',
    short: 'كفر فانجارد',
    slug: 'vanguard-minimalist-laptop-sleeve',
    categorySlug: 'fashion-bags',
    price: 950,
    stock: 40,
    featured: false,
    description:
      'كفر حماية رفيع من المايكروفايبر بقفل مغناطيسي وجيب أمامي للشواحن والكابلات والدفاتر.',
  },
  {
    name: 'هودي قطن ثقيل إيفري داي',
    short: 'هودي إيفري داي',
    slug: 'everyday-heavyweight-cotton-hoodie',
    categorySlug: 'fashion-bags',
    price: 1650,
    stock: 32,
    featured: false,
    description:
      'هودي قطن 420 جرام بقصة مريحة، كابوشة مبطنة، وأساور مضلعة، وفرو داخلي ناعم مش بيكلكع.',
  },
  {
    name: 'شنطة كروس نوماد',
    short: 'شنطة نوماد كروس',
    slug: 'nomad-crossbody-sling-bag',
    categorySlug: 'fashion-bags',
    price: 1150,
    stock: 27,
    featured: false,
    description:
      'شنطة كروس 4 لتر للاستخدام اليومي بقفل مغناطيسي سريع، سوستات مقاومة للماء، وجيوب تنظيم داخلية.',
  },

  // إكسسوارات وشواحن (4)
  {
    name: 'شاحن فولت جان 100 واط 4 منافذ',
    short: 'شاحن فولت جان 100W',
    slug: 'voltgan-100w-4-port-fast-charger',
    categorySlug: 'accessories',
    price: 1750,
    stock: 45,
    featured: true,
    description:
      'شاحن حائط GaN صغير بثلاث منافذ USB-C PD ومنفذ USB-A، بيشحن لابتوب وتابلت وموبايل في نفس الوقت.',
  },
  {
    name: 'دوك أومني هب 8 في 1 USB-C',
    short: 'دوك أومني هب',
    slug: 'omnihub-8-in-1-usb-c-dock',
    categorySlug: 'accessories',
    price: 1890,
    stock: 29,
    featured: false,
    description:
      'دوك ألومنيوم بمنفذ HDMI بدقة 4K 60 هرتز، إيثرنت جيجابت، قارئ كروت SD، وتمرير شحن 100 واط.',
  },
  {
    name: 'ستاند شحن ماج ستاند 3 في 1',
    short: 'ستاند ماج ستاند',
    slug: 'magstand-3-in-1-wireless-charger',
    categorySlug: 'accessories',
    price: 2150,
    stock: 16,
    featured: false,
    description:
      'ستاند شحن لاسلكي مغناطيسي بيشحن الموبايل والإيربودز والساعة على كابل واحد وبترتيب.',
  },
  {
    name: 'كابل USB-C فليكس 2 متر (قطعتين)',
    short: 'كابل USB-C فليكس',
    slug: 'flexbraided-usb-c-cable-2-pack',
    categorySlug: 'accessories',
    price: 450,
    stock: 60,
    featured: false,
    description:
      'كابلين USB-C بطول 2 متر وشحن 100 واط بجدلة نايلون، متجربين على أكتر من 25 ألف ثنية.',
  },

  // رياضة وعناية (4)
  {
    name: 'زمزمية هيدروبيك معزولة 32 أونصة',
    short: 'زمزمية هيدروبيك',
    slug: 'hydropeak-insulated-bottle-32oz',
    categorySlug: 'fitness-lifestyle',
    price: 850,
    stock: 48,
    featured: true,
    description:
      'زمزمية ستانلس ستيل بعزل حراري مزدوج بتحفظ المشروب بارد 24 ساعة أو سخن 12 ساعة.',
  },
  {
    name: 'مسدس مساج ثيرمو بالس',
    short: 'مسدس مساج ثيرمو',
    slug: 'thermopulse-mini-massage-gun',
    categorySlug: 'fitness-lifestyle',
    price: 2450,
    stock: 15,
    featured: false,
    description:
      'جهاز مساج صغير وهادي لاستشفاء العضلات، بـ4 سرعات و4 رؤوس مختلفة وشنطة سفر.',
  },
  {
    name: 'سجادة يوغا بالانس فلو',
    short: 'سجادة بالانس فلو',
    slug: 'balanceflow-cork-rubber-yoga-mat',
    categorySlug: 'fitness-lifestyle',
    price: 1350,
    stock: 20,
    featured: false,
    description:
      'سجادة يوغا 5 مم من مطاط طبيعي وفلين مضاد للبكتيريا، ثبات عالي على الأرض ومريحة للتمرين في البيت.',
  },
  {
    name: 'ماكينة إسبريسو بروجو المحمولة',
    short: 'ماكينة بروجو',
    slug: 'brewgo-portable-espresso-maker',
    categorySlug: 'fitness-lifestyle',
    price: 2950,
    stock: 4, // مخزون قليل عن قصد لإظهار تنبيهات المخزون في لوحة الأدمن
    featured: false,
    description:
      'ماكينة إسبريسو سفر بشحن USB-C، بتشتغل بالبن المطحون أو الكبسولات وبتطلع كريما حقيقية في أي مكان.',
  },
];

async function main() {
  console.log('Seeding NovaMart database...');

  // 1. Seed Admin & Sample Customer Users
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const customerPasswordHash = await bcrypt.hash('Customer123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@novamart.com' },
    update: {
      name: 'إدارة نوفامارت',
      role: 'ADMIN',
    },
    create: {
      name: 'إدارة نوفامارت',
      email: 'admin@novamart.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      phone: '+20 100 555 0199',
      address: '٢٨ شارع مصطفى النحاس، مدينة نصر',
      city: 'القاهرة',
      postalCode: '11765',
      country: 'مصر',
      cart: { create: {} },
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'customer@novamart.com' },
    update: {},
    create: {
      name: 'أحمد محمود',
      email: 'customer@novamart.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      phone: '+20 100 234 5678',
      address: '١٢ شارع التحرير، الدقي، الدور الثالث',
      city: 'الجيزة',
      postalCode: '12611',
      country: 'مصر',
      cart: { create: {} },
    },
  });

  // Ensure carts exist for both users
  await prisma.cart.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id },
  });
  await prisma.cart.upsert({
    where: { userId: customer.id },
    update: {},
    create: { userId: customer.id },
  });

  // 2. Seed Categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const imageUrl = createSvgImage(`cat-${cat.slug}.svg`, {
      title: cat.name,
      subtitle: 'تشكيلة مختارة',
      badge: 'قسم',
      ...cat.palette,
    });

    const savedCategory = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl,
      },
    });
    categoryMap.set(cat.slug, savedCategory);
  }

  // 3. Seed 24 Products
  const productMap = new Map();
  for (const item of PRODUCTS) {
    const catMeta = CATEGORIES.find((c) => c.slug === item.categorySlug);
    const category = categoryMap.get(item.categorySlug);
    const imageUrl = createSvgImage(`prod-${item.slug}.svg`, {
      title: item.short || item.name,
      subtitle: `${catMeta.name} • ${item.price.toLocaleString('en-US')} ج.م`,
      badge: item.featured ? 'الأكثر طلبًا' : catMeta.name,
      ...catMeta.palette,
    });

    const savedProduct = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        price: item.price,
        stock: item.stock,
        featured: item.featured,
        categoryId: category.id,
        imageUrl,
        images: JSON.stringify([imageUrl]),
      },
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: item.price,
        stock: item.stock,
        featured: item.featured,
        categoryId: category.id,
        imageUrl,
        images: JSON.stringify([imageUrl]),
      },
    });
    productMap.set(item.slug, savedProduct);
  }

  // 4. Seed Sample Reviews
  const sampleReviews = [
    {
      productSlug: 'aerobook-pro-14-laptop',
      rating: 5,
      comment: 'سريع جدًا وهادي، وشاشة 2.8K مريحة جدًا في القراءة والمذاكرة لساعات.',
    },
    {
      productSlug: 'pulseanc-wireless-headphones',
      rating: 5,
      comment: 'إلغاء الضوضاء بيقطع دوشة المكتبة تمامًا، ومريح جدًا للاستخدام الطويل.',
    },
    {
      productSlug: 'keycraft-k75-mechanical-keyboard',
      rating: 4,
      comment: 'إحساس الكيبورد ممتاز واللاسلكي ثابت، البطارية بتقعد أسابيع مع إضاءة خفيفة.',
    },
    {
      productSlug: 'metropack-22l-tech-backpack',
      rating: 5,
      comment: 'شايلة اللابتوب والتابلت والشاحن بترتيب ومن غير ما تبقى تقيلة.',
    },
  ];

  for (const rev of sampleReviews) {
    const prod = productMap.get(rev.productSlug);
    if (prod) {
      await prisma.review.upsert({
        where: {
          userId_productId: {
            userId: customer.id,
            productId: prod.id,
          },
        },
        update: {
          rating: rev.rating,
          comment: rev.comment,
        },
        create: {
          userId: customer.id,
          productId: prod.id,
          rating: rev.rating,
          comment: rev.comment,
        },
      });
    }
  }

  // 5. Seed Sample Orders (idempotent via unique orderNumber)
  const laptop = productMap.get('aerobook-pro-14-laptop');
  const headphones = productMap.get('pulseanc-wireless-headphones');
  const charger = productMap.get('voltgan-100w-4-port-fast-charger');

  if (headphones && charger) {
    await prisma.order.upsert({
      where: { orderNumber: 'ORD-100001' },
      update: {},
      create: {
        orderNumber: 'ORD-100001',
        userId: customer.id,
        status: 'DELIVERED',
        paymentMethod: 'CARD',
        paymentStatus: 'PAID',
        cardLast4: '4242',
        subtotal: 8550,
        shippingFee: 0,
        total: 8550,
        shippingName: 'أحمد محمود',
        shippingPhone: '+20 100 234 5678',
        shippingAddress: '١٢ شارع التحرير، الدقي، الدور الثالث',
        shippingCity: 'الجيزة',
        shippingPostalCode: '12611',
        shippingCountry: 'مصر',
        items: {
          create: [
            {
              productId: headphones.id,
              productName: headphones.name,
              productImage: headphones.imageUrl,
              price: headphones.price,
              quantity: 1,
            },
            {
              productId: charger.id,
              productName: charger.name,
              productImage: charger.imageUrl,
              price: charger.price,
              quantity: 1,
            },
          ],
        },
      },
    });
  }

  if (laptop) {
    await prisma.order.upsert({
      where: { orderNumber: 'ORD-100002' },
      update: {},
      create: {
        orderNumber: 'ORD-100002',
        userId: customer.id,
        status: 'SHIPPED',
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        subtotal: 42999,
        shippingFee: 0,
        total: 42999,
        shippingName: 'أحمد محمود',
        shippingPhone: '+20 100 234 5678',
        shippingAddress: '١٢ شارع التحرير، الدقي، الدور الثالث',
        shippingCity: 'الجيزة',
        shippingPostalCode: '12611',
        shippingCountry: 'مصر',
        items: {
          create: [
            {
              productId: laptop.id,
              productName: laptop.name,
              productImage: laptop.imageUrl,
              price: laptop.price,
              quantity: 1,
            },
          ],
        },
      },
    });
  }

  console.log('Seed complete:');
  console.log('  Admin:    admin@novamart.com / Admin123!');
  console.log('  Customer: customer@novamart.com / Customer123!');
  console.log(`  Categories: ${CATEGORIES.length}, Products: ${PRODUCTS.length}`);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
