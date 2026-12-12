import 'dotenv/config';
import { validateEnv } from '../config/env.js';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import WebsiteContent from '../models/WebsiteContent.js';
import { getDefaultWebsiteContent } from '../services/defaultContentService.js';

const CATEGORIES_SEED = [
  {
    slug: 'drug-related-research-compounds',
    displayOrder: 1,
    isActive: true,
    translations: {
      en: {
        name: 'Drug-Related Research Compounds',
        description:
          'Reference samples, related impurities and key intermediates for analytical and R&D use. Not commercial APIs.'
      },
      fr: {
        name: 'Composés de Recherche Liés aux Médicaments',
        description:
          'Échantillons de référence, impuretés apparentées et intermédiaires clés pour la recherche analytique et R&D. Non destinés à un usage API commercial.'
      },
      zh: {
        name: '药物研发对照化合物',
        description: '用于分析测试与药物研发的对照样品、相关杂质及关键中间体（非商业化原料药）。'
      }
    }
  },
  {
    slug: 'fluorescent-dyes',
    displayOrder: 2,
    isActive: true,
    translations: {
      en: {
        name: 'Fluorescent Dyes',
        description:
          'Near-infrared cyanine, fluorescein and rhodamine fluorophores and conjugation-ready derivatives for research.'
      },
      fr: {
        name: 'Colorants Fluorescents',
        description:
          'Cyanines proche infrarouge, fluorescéines, rhodamines et dérivés prêts pour la conjugaison destinés à la recherche.'
      },
      zh: {
        name: '荧光染料与探针',
        description: '用于科研与生物成像的近红外花菁染料、荧光素、罗丹明及其可偶联活化衍生物。'
      }
    }
  }
];

const runSeed = async () => {
  validateEnv();

  const adminEmail = String(process.env.SEED_ADMIN_EMAIL || '').toLowerCase().trim();
  const adminPassword = String(process.env.SEED_ADMIN_PASSWORD || '');
  const adminName = String(process.env.SEED_ADMIN_NAME || 'System Administrator').trim();

  if (!adminEmail || !adminPassword) {
    throw new Error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in environment before seeding.');
  }

  await connectDB();

  let admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    admin = await Admin.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'super_admin',
      isActive: true
    });
    console.log(`Seeded admin account: ${admin.email}`);
  } else {
    console.log(`Admin account already exists: ${admin.email}`);
  }

  const content = await WebsiteContent.findOne({ key: 'primary' });
  if (!content) {
    await WebsiteContent.create(getDefaultWebsiteContent());
    console.log('Seeded primary website content & configuration.');
  } else {
    console.log('Website content document already exists.');
  }

  for (const catData of CATEGORIES_SEED) {
    const existing = await Category.findOne({ slug: catData.slug });
    if (!existing) {
      const cat = await Category.create(catData);
      console.log(`Seeded category: ${cat.translations.en.name}`);
    }
  }

  console.log('Database seed complete (admin, content, and official categories).');
  process.exit(0);
};

runSeed().catch((err) => {
  console.error('Seed error:', err?.message || err);
  process.exit(1);
});
