import mongoose from 'mongoose';

const websiteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'primary'
    },
    companyInfo: {
      name: { type: String, default: 'Chembros Pharma' },
      tagline: {
        en: { type: String, default: 'Precision Chemistry. Reliable Partnerships. Innovative Solutions.' },
        fr: { type: String, default: 'Chimie de Précision. Partenariats Fiables. Solutions Innovantes.' },
        zh: { type: String, default: '精密化学 · 可靠伙伴 · 创新方案' }
      },
      logo: {
        url: { type: String, default: '' },
        publicId: { type: String, default: '' }
      },
      email: { type: String, default: 'enquiries@chembrospharma.com' },
      salesEmail: { type: String, default: 'enquiries@chembrospharma.com' },
      phone: { type: String, default: '' },
      whatsappNumber: { type: String, default: '' },
      address: {
        en: { type: String, default: '' },
        fr: { type: String, default: '' },
        zh: { type: String, default: '' }
      },
      socialLinks: {
        linkedin: { type: String, default: '' },
        twitter: { type: String, default: '' },
        website: { type: String, default: 'https://www.chembrospharma.com' }
      }
    },
    settings: {
      defaultLanguage: {
        type: String,
        enum: ['en', 'fr', 'zh'],
        default: 'en'
      },
      enabledLanguages: {
        type: [String],
        default: ['en', 'fr', 'zh']
      }
    },
    banner: {
      isActive: { type: Boolean, default: false },
      link: { type: String, default: '/products' },
      translations: {
        en: {
          text: { type: String, default: '' },
          ctaLabel: { type: String, default: '' }
        },
        fr: {
          text: { type: String, default: '' },
          ctaLabel: { type: String, default: '' }
        },
        zh: {
          text: { type: String, default: '' },
          ctaLabel: { type: String, default: '' }
        }
      }
    },
    hero: {
      image: {
        url: { type: String, default: '/images/hero-lab.jpg' },
        publicId: { type: String, default: '' }
      },
      translations: {
        en: {
          headline: { type: String, default: 'Advancing pharmaceutical chemistry through expertise and innovation' },
          description: {
            type: String,
            default: 'Custom synthesis, API intermediates, pharmaceutical impurities, fluorescent dyes, and specialty chemicals for pharmaceutical companies, CROs, CDMOs, biotechnology, and research organisations.'
          },
          primaryCta: { type: String, default: 'Explore Our Capabilities' },
          secondaryCta: { type: String, default: 'Request a Quote' }
        },
        fr: {
          headline: { type: String, default: 'Faire progresser la chimie pharmaceutique par l’expertise et l’innovation' },
          description: {
            type: String,
            default: 'Synthèse sur mesure, intermédiaires API, impuretés pharmaceutiques, colorants fluorescents et produits chimiques de spécialité pour la recherche pharmaceutique et biotechnologique.'
          },
          primaryCta: { type: String, default: 'Découvrir Nos Capacités' },
          secondaryCta: { type: String, default: 'Demander un Devis' }
        },
        zh: {
          headline: { type: String, default: '以专业技术与持续创新推动药物化学发展' },
          description: {
            type: String,
            default: '为全球制药企业、CRO、CDMO、生物技术公司及科研机构提供定制合成、原料药中间体、药物杂质、荧光染料及特种精细化学品。'
          },
          primaryCta: { type: String, default: '探索技术能力' },
          secondaryCta: { type: String, default: '申请报价' }
        }
      }
    },
    about: {
      image: {
        url: { type: String, default: '/images/about-lab.jpg' },
        publicId: { type: String, default: '' }
      },
      translations: {
        en: { type: mongoose.Schema.Types.Mixed, default: {} },
        fr: { type: mongoose.Schema.Types.Mixed, default: {} },
        zh: { type: mongoose.Schema.Types.Mixed, default: {} }
      }
    },
    services: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    whyChooseUs: {
      translations: {
        en: { type: mongoose.Schema.Types.Mixed, default: {} },
        fr: { type: mongoose.Schema.Types.Mixed, default: {} },
        zh: { type: mongoose.Schema.Types.Mixed, default: {} }
      }
    },
    researchDevelopment: {
      image: {
        url: { type: String, default: '/images/rd-facility.jpg' },
        publicId: { type: String, default: '' }
      },
      secondaryImage: {
        url: { type: String, default: '/images/synthesis-lab.jpg' },
        publicId: { type: String, default: '' }
      },
      translations: {
        en: { type: mongoose.Schema.Types.Mixed, default: {} },
        fr: { type: mongoose.Schema.Types.Mixed, default: {} },
        zh: { type: mongoose.Schema.Types.Mixed, default: {} }
      }
    },
    qualityAssurance: {
      image: {
        url: { type: String, default: '/images/quality-lab.jpg' },
        publicId: { type: String, default: '' }
      },
      translations: {
        en: { type: mongoose.Schema.Types.Mixed, default: {} },
        fr: { type: mongoose.Schema.Types.Mixed, default: {} },
        zh: { type: mongoose.Schema.Types.Mixed, default: {} }
      }
    },
    workingProcess: {
      translations: {
        en: { type: mongoose.Schema.Types.Mixed, default: {} },
        fr: { type: mongoose.Schema.Types.Mixed, default: {} },
        zh: { type: mongoose.Schema.Types.Mixed, default: {} }
      }
    },
    cta: {
      translations: {
        en: { type: mongoose.Schema.Types.Mixed, default: {} },
        fr: { type: mongoose.Schema.Types.Mixed, default: {} },
        zh: { type: mongoose.Schema.Types.Mixed, default: {} }
      }
    },
    footer: {
      translations: {
        en: { type: mongoose.Schema.Types.Mixed, default: {} },
        fr: { type: mongoose.Schema.Types.Mixed, default: {} },
        zh: { type: mongoose.Schema.Types.Mixed, default: {} }
      }
    },
    legal: {
      privacyPolicy: {
        en: { type: String, default: '' },
        fr: { type: String, default: '' },
        zh: { type: String, default: '' }
      },
      terms: {
        en: { type: String, default: '' },
        fr: { type: String, default: '' },
        zh: { type: String, default: '' }
      }
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    }
  },
  { timestamps: true }
);

const WebsiteContent = mongoose.model('WebsiteContent', websiteContentSchema);
export default WebsiteContent;
