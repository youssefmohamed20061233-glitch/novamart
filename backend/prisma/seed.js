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
  <text x="400" y="452" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="700" fill="#ffffff">${safeTitle}</text>
  <text x="400" y="492" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="500" fill="#cbd5e1">${safeSubtitle}</text>
</svg>`;

  fs.writeFileSync(path.join(SEED_ASSETS_DIR, filename), svg, 'utf8');
  return `/uploads/seed/${filename}`;
}

const CATEGORIES = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'High-performance laptops, monitors, tablets, and everyday computing essentials.',
    palette: { bg1: '#0f172a', bg2: '#1e293b', accent: '#38bdf8' },
  },
  {
    name: 'Audio & Wearables',
    slug: 'audio-wearables',
    description: 'Studio headphones, wireless earbuds, smartwatches, and portable speakers.',
    palette: { bg1: '#1e1b4b', bg2: '#312e81', accent: '#a855f7' },
  },
  {
    name: 'Home & Workspace',
    slug: 'home-workspace',
    description: 'Ergonomic desk gear, smart lighting, mechanical keyboards, and modern home tools.',
    palette: { bg1: '#064e3b', bg2: '#0f766e', accent: '#34d399' },
  },
  {
    name: 'Fashion & Bags',
    slug: 'fashion-bags',
    description: 'Minimalist backpacks, commuter sleeves, jackets, and everyday carry apparel.',
    palette: { bg1: '#3f1d2b', bg2: '#701a3c', accent: '#fb7185' },
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'USB-C hubs, fast GaN chargers, MagSafe stands, and protective cases.',
    palette: { bg1: '#27272a', bg2: '#3f3f46', accent: '#f59e0b' },
  },
  {
    name: 'Fitness & Lifestyle',
    slug: 'fitness-lifestyle',
    description: 'Insulated bottles, recovery tools, yoga mats, and smart hydration gear.',
    palette: { bg1: '#172554', bg2: '#1d4ed8', accent: '#60a5fa' },
  },
];

const PRODUCTS = [
  // Electronics (4)
  {
    name: 'AeroBook Pro 14" Laptop',
    slug: 'aerobook-pro-14-laptop',
    categorySlug: 'electronics',
    price: 1199.0,
    stock: 14,
    featured: true,
    description:
      'Ultra-thin 14-inch laptop with crisp 2.8K display, 16GB unified memory, 512GB NVMe SSD, and 15-hour all-day battery life built for students and creators.',
  },
  {
    name: 'ViewCore 27" 4K IPS Monitor',
    slug: 'viewcore-27-4k-ips-monitor',
    categorySlug: 'electronics',
    price: 389.99,
    stock: 18,
    featured: true,
    description:
      'Frameless 27-inch 4K UHD IPS display with 99% sRGB coverage, USB-C 65W power delivery, and height-adjustable ergonomic stand.',
  },
  {
    name: 'SlatePad 11" Creator Tablet',
    slug: 'slatepad-11-creator-tablet',
    categorySlug: 'electronics',
    price: 499.0,
    stock: 22,
    featured: false,
    description:
      'Lightweight aluminum tablet featuring a 120Hz laminated display, quad stereo speakers, and low-latency stylus support for note-taking and sketching.',
  },
  {
    name: 'PixelCam 4K Streaming Webcam',
    slug: 'pixelcam-4k-streaming-webcam',
    categorySlug: 'electronics',
    price: 119.5,
    stock: 30,
    featured: false,
    description:
      'True 4K autofocus webcam with dual noise-cancelling microphones, low-light HDR correction, and built-in privacy shutter.',
  },

  // Audio & Wearables (4)
  {
    name: 'PulseANC Wireless Headphones',
    slug: 'pulseanc-wireless-headphones',
    categorySlug: 'audio-wearables',
    price: 229.0,
    stock: 25,
    featured: true,
    description:
      'Over-ear hybrid active noise-cancelling headphones delivering 40 hours of playback, multipoint Bluetooth 5.3, and memory-foam ear cushions.',
  },
  {
    name: 'AirBuds Studio Pro Earbuds',
    slug: 'airbuds-studio-pro-earbuds',
    categorySlug: 'audio-wearables',
    price: 139.0,
    stock: 35,
    featured: true,
    description:
      'Compact true wireless earbuds with adaptive transparency mode, spatial audio support, IPX5 sweat resistance, and wireless charging case.',
  },
  {
    name: 'ChronoFit S3 Smartwatch',
    slug: 'chronofit-s3-smartwatch',
    categorySlug: 'audio-wearables',
    price: 189.99,
    stock: 19,
    featured: false,
    description:
      'AMOLED fitness and lifestyle smartwatch with GPS tracking, heart-rate & sleep insights, 10-day battery life, and interchangeable straps.',
  },
  {
    name: 'EchoMini Portable Bluetooth Speaker',
    slug: 'echomini-portable-bluetooth-speaker',
    categorySlug: 'audio-wearables',
    price: 69.99,
    stock: 42,
    featured: false,
    description:
      'Waterproof IP67 portable speaker with 360-degree punchy bass, built-in carry loop, and 16 hours of continuous wireless playtime.',
  },

  // Home & Workspace (4)
  {
    name: 'KeyCraft K75 Mechanical Keyboard',
    slug: 'keycraft-k75-mechanical-keyboard',
    categorySlug: 'home-workspace',
    price: 129.0,
    stock: 26,
    featured: true,
    description:
      'Compact 75% gasket-mounted wireless mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and subtle white backlighting.',
  },
  {
    name: 'GlidePro Ergonomic Vertical Mouse',
    slug: 'glidepro-ergonomic-vertical-mouse',
    categorySlug: 'home-workspace',
    price: 54.99,
    stock: 34,
    featured: false,
    description:
      'Sculpted wireless mouse engineered to reduce wrist strain, featuring quiet clicks, 4000 DPI precision sensor, and USB-C fast recharge.',
  },
  {
    name: 'LuminaBar Monitor Light Bar',
    slug: 'luminabar-monitor-light-bar',
    categorySlug: 'home-workspace',
    price: 49.5,
    stock: 28,
    featured: false,
    description:
      'Asymmetric glare-free LED desk lamp that mounts directly on top of your monitor with stepless dimming and warm-to-cool color temperature.',
  },
  {
    name: 'NordicDesk Wool Felt Desk Mat',
    slug: 'nordicdesk-wool-felt-desk-mat',
    categorySlug: 'home-workspace',
    price: 34.0,
    stock: 50,
    featured: false,
    description:
      'Extra-large 90x40cm merino wool felt desk pad that protects your desk surface, dampens keyboard acoustics, and organizes your workspace.',
  },

  // Fashion & Bags (4)
  {
    name: 'MetroPack 22L Tech Backpack',
    slug: 'metropack-22l-tech-backpack',
    categorySlug: 'fashion-bags',
    price: 94.0,
    stock: 21,
    featured: true,
    description:
      'Water-resistant commuter backpack with suspended 16-inch laptop compartment, hidden passport pocket, and breathable padded mesh back.',
  },
  {
    name: 'Vanguard Minimalist Laptop Sleeve',
    slug: 'vanguard-minimalist-laptop-sleeve',
    categorySlug: 'fashion-bags',
    price: 39.99,
    stock: 40,
    featured: false,
    description:
      'Slim microfiber-lined protective sleeve with magnetic closure and front accessory pocket for chargers, cables, and notebooks.',
  },
  {
    name: 'Everyday Heavyweight Cotton Hoodie',
    slug: 'everyday-heavyweight-cotton-hoodie',
    categorySlug: 'fashion-bags',
    price: 68.0,
    stock: 32,
    featured: false,
    description:
      'Relaxed-fit 420gsm organic combed cotton hoodie with double-lined hood, ribbed cuffs, and pre-shrunk soft brushed fleece interior.',
  },
  {
    name: 'Nomad Crossbody Sling Bag',
    slug: 'nomad-crossbody-sling-bag',
    categorySlug: 'fashion-bags',
    price: 52.0,
    stock: 27,
    featured: false,
    description:
      'Compact 4L everyday carry sling with quick-release magnetic buckle, weatherproof zippers, and internal organizer slots.',
  },

  // Accessories (4)
  {
    name: 'VoltGaN 100W 4-Port Fast Charger',
    slug: 'voltgan-100w-4-port-fast-charger',
    categorySlug: 'accessories',
    price: 59.99,
    stock: 45,
    featured: true,
    description:
      'Compact GaN wall charger with 3 USB-C PD ports and 1 USB-A port capable of fast-charging a laptop, tablet, and phone simultaneously.',
  },
  {
    name: 'OmniHub 8-in-1 USB-C Dock',
    slug: 'omnihub-8-in-1-usb-c-dock',
    categorySlug: 'accessories',
    price: 64.5,
    stock: 29,
    featured: false,
    description:
      'CNC aluminum USB-C hub featuring 4K 60Hz HDMI, Gigabit Ethernet, SD/microSD card readers, 100W PD pass-through, and dual USB 3.2 ports.',
  },
  {
    name: 'MagStand 3-in-1 Wireless Charger',
    slug: 'magstand-3-in-1-wireless-charger',
    categorySlug: 'accessories',
    price: 79.0,
    stock: 16,
    featured: false,
    description:
      'Weighted aluminum magnetic charging stand that powers your phone, wireless earbuds, and smartwatch on a single neat cable.',
  },
  {
    name: 'FlexBraided USB-C Cable 2-Pack',
    slug: 'flexbraided-usb-c-cable-2-pack',
    categorySlug: 'accessories',
    price: 22.99,
    stock: 60,
    featured: false,
    description:
      '2-meter 100W nylon-braided USB-C to USB-C cables tested for 25,000+ bends with integrated silicone cable ties.',
  },

  // Fitness & Lifestyle (4)
  {
    name: 'HydroPeak Insulated Bottle 32oz',
    slug: 'hydropeak-insulated-bottle-32oz',
    categorySlug: 'fitness-lifestyle',
    price: 32.5,
    stock: 48,
    featured: true,
    description:
      'Double-wall vacuum-insulated 18/8 stainless steel water bottle keeping drinks ice-cold for 24 hours or piping hot for 12 hours.',
  },
  {
    name: 'ThermoPulse Mini Massage Gun',
    slug: 'thermopulse-mini-massage-gun',
    categorySlug: 'fitness-lifestyle',
    price: 89.0,
    stock: 15,
    featured: false,
    description:
      'Whisper-quiet percussion muscle recovery massager with 4 speed settings, 4 interchangeable heads, and travel pouch.',
  },
  {
    name: 'BalanceFlow Cork & Rubber Yoga Mat',
    slug: 'balanceflow-cork-rubber-yoga-mat',
    categorySlug: 'fitness-lifestyle',
    price: 64.0,
    stock: 20,
    featured: false,
    description:
      'Eco-friendly 5mm natural tree-rubber and antimicrobial cork mat offering superior non-slip grip for studio or home workouts.',
  },
  {
    name: 'BrewGo Portable Espresso Maker',
    slug: 'brewgo-portable-espresso-maker',
    categorySlug: 'fitness-lifestyle',
    price: 74.99,
    stock: 4, // Intentionally low stock to showcase low-stock admin alerts!
    featured: false,
    description:
      'USB-C rechargeable travel espresso brewer compatible with ground coffee and capsules for rich crema anywhere.',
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
      name: 'NovaMart Admin',
      role: 'ADMIN',
    },
    create: {
      name: 'NovaMart Admin',
      email: 'admin@novamart.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      phone: '+1 555 010 9999',
      address: '100 Commerce Way, Suite 400',
      city: 'San Francisco',
      postalCode: '94105',
      country: 'United States',
      cart: { create: {} },
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'customer@novamart.com' },
    update: {},
    create: {
      name: 'Alex Morgan',
      email: 'customer@novamart.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      phone: '+1 555 234 5678',
      address: '42 University Ave, Apt 3B',
      city: 'Boston',
      postalCode: '02115',
      country: 'United States',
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
      subtitle: 'Curated Collection',
      badge: 'CATEGORY',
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
      title: item.name.length > 26 ? `${item.name.slice(0, 24)}…` : item.name,
      subtitle: `${catMeta.name} • $${item.price.toFixed(2)}`,
      badge: item.featured ? 'FEATURED' : catMeta.name.toUpperCase(),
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
      comment: 'Blazingly fast, whisper quiet, and the 2.8K screen makes coding and reading effortless.',
    },
    {
      productSlug: 'pulseanc-wireless-headphones',
      rating: 5,
      comment: 'Noise cancellation blocks out campus library chatter completely. Super comfortable for long sessions.',
    },
    {
      productSlug: 'keycraft-k75-mechanical-keyboard',
      rating: 4,
      comment: 'Great tactile feel and clean wireless setup. Battery lasts weeks with the backlight low.',
    },
    {
      productSlug: 'metropack-22l-tech-backpack',
      rating: 5,
      comment: 'Fits my 14-inch laptop, tablet, and charger neatly without feeling bulky.',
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
        subtotal: 288.99,
        shippingFee: 0,
        total: 288.99,
        shippingName: 'Alex Morgan',
        shippingPhone: '+1 555 234 5678',
        shippingAddress: '42 University Ave, Apt 3B',
        shippingCity: 'Boston',
        shippingPostalCode: '02115',
        shippingCountry: 'United States',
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
        subtotal: 1199.0,
        shippingFee: 0,
        total: 1199.0,
        shippingName: 'Alex Morgan',
        shippingPhone: '+1 555 234 5678',
        shippingAddress: '42 University Ave, Apt 3B',
        shippingCity: 'Boston',
        shippingPostalCode: '02115',
        shippingCountry: 'United States',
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
