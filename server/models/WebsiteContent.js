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
      name: { type: String, default: 'Chembros Lifesciences' },
      tagline: {
        en: { type: String, default: 'Pharmaceutical Research & Custom Chemical Synthesis' },
        fr: { type: String, default: 'Recherche Pharmaceutique et Synthèse Chimique sur Mesure' },
        zh: { type: String, default: '药物研发与定制化学合成' }
      },
      logo: {
        url: { type: String, default: '' },
        publicId: { type: String, default: '' }
      },
      email: { type: String, default: 'info@chembroslifesciences.com' },
      salesEmail: { type: String, default: 'sales@chembroslifesciences.com' },
      phone: { type: String, default: '+1 (617) 555-0194' },
      address: {
        en: { type: String, default: '450 Kendall Square Research Park, Suite 320, Cambridge, MA 02142, USA' },
        fr: { type: String, default: '450 Kendall Square Research Park, Suite 320, Cambridge, MA 02142, États-Unis' },
        zh: { type: String, default: '美国马萨诸塞州剑桥市肯德尔广场研发园450号320室 (02142)' }
      },
      socialLinks: {
        linkedin: { type: String, default: 'https://www.linkedin.com' },
        twitter: { type: String, default: '' },
        website: { type: String, default: '' }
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
      },
      notifications: {
        emailOnInquiry: { type: Boolean, default: true },
        emailOnLowStock: { type: Boolean, default: true },
        notificationEmail: { type: String, default: 'inquiries@chembroslifesciences.com' }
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
          headline: { type: String, default: 'Advancing Pharmaceutical Research Through Precision Chemistry' },
          description: {
            type: String,
            default: 'Delivering reliable custom synthesis, impurity standards, and specialized research solutions for pharmaceutical and biotechnology industries.'
          },
          primaryCta: { type: String, default: 'Explore Our Services' },
          secondaryCta: { type: String, default: 'Discuss Your Project' }
        },
        fr: {
          headline: { type: String, default: 'Faire Progresser la Recherche Pharmaceutique par la Chimie de Précision' },
          description: {
            type: String,
            default: "Fournir des solutions fiables de synthèse sur mesure, d'étalons d'impuretés et de recherche spécialisée pour les industries pharmaceutiques et biotechnologiques."
          },
          primaryCta: { type: String, default: 'Découvrir Nos Services' },
          secondaryCta: { type: String, default: 'Discuter de Votre Projet' }
        },
        zh: {
          headline: { type: String, default: '以精密化学推动前沿药物研发创新' },
          description: {
            type: String,
            default: '为全球制药及生物技术企业提供可靠的定制合成、杂质对照品及专业化化学研发解决方案。'
          },
          primaryCta: { type: String, default: '探索我们的服务' },
          secondaryCta: { type: String, default: '洽谈您的项目' }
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
