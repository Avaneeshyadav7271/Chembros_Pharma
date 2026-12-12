export const getDefaultWebsiteContent = () => ({
  key: 'primary',
  companyInfo: {
    name: 'Chembros Pharma',
    tagline: {
      en: 'Precision Chemistry. Reliable Partnerships. Innovative Solutions.',
      fr: 'Chimie de Précision. Partenariats Fiables. Solutions Innovantes.',
      zh: '精密化学 · 可靠伙伴 · 创新方案'
    },
    logo: { url: '', publicId: '' },
    email: 'enquiries@chembrospharma.com',
    salesEmail: 'enquiries@chembrospharma.com',
    phone: '',
    whatsappNumber: '',
    address: {
      en: '',
      fr: '',
      zh: ''
    },
    socialLinks: {
      linkedin: '',
      twitter: '',
      website: 'https://www.chembrospharma.com'
    }
  },
  settings: {
    defaultLanguage: 'en',
    enabledLanguages: ['en', 'fr', 'zh']
  },
  banner: {
    isActive: false,
    link: '/products',
    translations: {
      en: {
        text: 'Drug-related research compounds, NIR cyanine dyes, fluorescein & rhodamine fluorophores — supplied for research use.',
        ctaLabel: 'Browse Catalogue'
      },
      fr: {
        text: 'Composés de recherche, colorants cyanines PIR, fluorescéine et rhodamines — pour la recherche uniquement.',
        ctaLabel: 'Parcourir le Catalogue'
      },
      zh: {
        text: '药物研发对照化合物、近红外花菁染料、荧光素与罗丹明染料目录现已上线——仅供科研使用。',
        ctaLabel: '浏览产品目录'
      }
    }
  },
  hero: {
    image: { url: '/images/lab/lab-fume-hood.jpg', publicId: '' },
    translations: {
      en: {
        eyebrow: 'Your Chemistry Partner for Pharmaceutical Innovation',
        headline: 'Advancing pharmaceutical chemistry through expertise and innovation',
        description:
          'Custom synthesis · API intermediates · Pharmaceutical impurities · Fluorescent dyes · Specialty chemicals',
        primaryCta: 'Explore Our Divisions',
        secondaryCta: 'Request a Quote',
        stats: [
          { value: '10+', label: "years' industry experience" },
          { value: '5', label: 'specialised chemistry divisions' },
          { value: '7', label: 'dedicated chemistry professionals' }
        ]
      },
      fr: {
        eyebrow: 'Votre Partenaire Chimie pour l’Innovation Pharmaceutique',
        headline: 'Faire progresser la chimie pharmaceutique par l’expertise et l’innovation',
        description:
          'Synthèse sur mesure · Intermédiaires API · Impuretés pharmaceutiques · Colorants fluorescents · Produits chimiques de spécialité',
        primaryCta: 'Découvrir Nos Divisions',
        secondaryCta: 'Demander un Devis',
        stats: [
          { value: '10+', label: "ans d'expérience industrielle" },
          { value: '5', label: 'divisions chimiques spécialisées' },
          { value: '7', label: 'chimistes dédiés' }
        ]
      },
      zh: {
        eyebrow: '致力于医药创新的专业化学合作伙伴',
        headline: '以专业技术与持续创新推动药物化学发展',
        description:
          '定制合成 · 原料药中间体 · 药物杂质合成 · 荧光染料与探针 · 特种精细化学品',
        primaryCta: '探索五大业务板块',
        secondaryCta: '申请报价',
        stats: [
          { value: '10+', label: '年制药行业经验' },
          { value: '5', label: '个专业化学业务板块' },
          { value: '7', label: '位专注合成研发化学家' }
        ]
      }
    }
  },
  about: {
    image: { url: '/images/lab/lab-rotovap.jpg', publicId: '' },
    translations: {
      en: {
        sectionTitle: 'Company at a Glance',
        heading: 'Your Chemistry Partner for Pharmaceutical Innovation',
        intro:
          'Chembros Pharma is an emerging pharmaceutical chemistry and specialty chemicals company. We provide customised synthetic solutions, pharmaceutical intermediates, impurity synthesis and advanced fluorescent molecules to pharmaceutical companies, CROs, CDMOs, biotechnology companies and research organisations.',
        expertise:
          'Built on practical industry experience and driven by scientific curiosity, our team brings pharmaceutical professionals and skilled synthetic chemists together to solve complex chemical challenges, with technical excellence, confidentiality and close collaboration at every step.',
        capabilities:
          'Our collective capabilities bring together API and intermediate synthesis, reaction optimisation, problem-solving and a strong commitment to delivering reliable chemical solutions across heterocyclic chemistry, multistep synthesis, impurity profiling, and fluorophore conjugation.',
        infrastructure:
          'Practical pharmaceutical industry experience combined with a dedicated team of synthetic chemists, so the people who plan your chemistry and the people who run it work side by side.',
        commitment:
          'Your structures, routes and project details are treated in strict confidence, with direct technical communication from initial enquiry through delivery.',
        visionTitle: 'Our Vision',
        vision:
          'To emerge as a globally trusted pharmaceutical chemistry and specialty chemicals partner, recognised for scientific expertise, innovative synthetic solutions and reliable customer relationships.',
        missionTitle: 'Our Mission',
        mission:
          'To deliver high-quality chemical solutions through technical expertise, dedicated research, efficient project execution and a customer-first approach.',
        valuesTitle: 'Core Values',
        values: [
          {
            title: 'Technical excellence',
            description: 'Sound chemistry, careful execution and decisions grounded in data.'
          },
          {
            title: 'Customer collaboration',
            description: 'Open, direct communication with the chemists on your project.'
          },
          {
            title: 'Confidentiality',
            description: 'Your structures, routes and project details are protected.'
          },
          {
            title: 'Continuous improvement',
            description: 'Every project makes our methods and documentation better.'
          }
        ],
        teamTitle: 'Our Expertise & Team',
        teamSubtitle:
          'Three experienced pharmaceutical professionals working side by side with four dedicated synthetic chemists.',
        teamGroups: [
          {
            title: 'Three experienced pharmaceutical professionals',
            description:
              'More than a decade of industry expertise in API synthesis, custom synthesis and process development.',
            highlights: 'API synthesis · Custom synthesis · Process development · Project leadership'
          },
          {
            title: 'Four dedicated synthetic chemists',
            description:
              'Highly motivated, efficient and technically skilled chemists focused on research, synthesis, reaction optimisation and project execution.',
            highlights: 'Multistep synthesis · Optimisation · Purification · Reaction monitoring'
          }
        ],
        teamCapabilities: [
          'Heterocyclic chemistry',
          'Multistep synthesis',
          'Route scouting',
          'Reaction optimisation',
          'Process development',
          'Impurity profiling support',
          'Cyanine and BODIPY chemistry',
          'Linker and conjugation chemistry',
          'Purification and isolation'
        ],
        industriesTitle: 'Industries We Serve',
        industriesSubtitle: 'We work with organisations that need dependable chemistry, from discovery research to development.',
        industries: [
          {
            title: 'Pharmaceutical companies',
            description: 'Intermediates, impurities and custom molecules for development programmes'
          },
          {
            title: 'Generic drug manufacturers',
            description: 'Impurity samples and intermediates supporting generic development'
          },
          {
            title: 'CROs and CDMOs',
            description: 'Overflow synthesis and specialist chemistry for partner projects'
          },
          {
            title: 'Biotechnology companies',
            description: 'Building blocks, linkers and probes for discovery research'
          },
          {
            title: 'Academic research institutions',
            description: 'Custom compounds and dyes for research groups'
          },
          {
            title: 'Medicinal chemistry laboratories',
            description: 'Analogues, scaffolds and intermediates for SAR work'
          },
          {
            title: 'Analytical research laboratories',
            description: 'Impurity and related-substance samples for method work'
          },
          {
            title: 'Diagnostics & bioimaging research',
            description: 'Fluorophores and conjugation-ready dyes'
          },
          {
            title: 'Specialty chemical manufacturers',
            description: 'Fine chemicals and advanced intermediates'
          }
        ]
      },
      fr: {
        sectionTitle: 'Aperçu de l’Entreprise',
        heading: 'Votre Partenaire Chimie pour l’Innovation Pharmaceutique',
        intro:
          'Chembros Pharma est une société spécialisée en chimie pharmaceutique et produits chimiques de spécialité. Nous fournissons des solutions de synthèse sur mesure, des intermédiaires pharmaceutiques, la synthèse d’impuretés et des molécules fluorescentes avancées aux laboratoires pharmaceutiques, CRO, CDMO, sociétés de biotechnologie et organismes de recherche.',
        expertise:
          'Forte d’une solide expérience industrielle et animée par la rigueur scientifique, notre équipe associe des spécialistes pharmaceutiques et des chimistes de synthèse expérimentés pour résoudre vos défis chimiques avec excellence technique et confidentialité.',
        capabilities:
          'Nos compétences réunissent la synthèse d’API et d’intermédiaires, l’optimisation de réactions, la chimie hétérocyclique, la synthèse multi-étapes, le profilage d’impuretés et la chimie de conjugaison des fluorophores.',
        infrastructure:
          'L’expérience industrielle alliée à une équipe dédiée de chimistes synthétiques : les scientifiques qui conçoivent votre voie de synthèse sont ceux qui la réalisent au laboratoire.',
        commitment:
          'Vos structures, voies de synthèse et détails de projets restent strictement confidentiels, avec une communication technique directe à chaque étape.',
        visionTitle: 'Notre Vision',
        vision:
          'Devenir un partenaire mondialement reconnu en chimie pharmaceutique et chimie fine, apprécié pour son expertise scientifique, ses solutions synthétiques innovantes et la fiabilité de ses relations clients.',
        missionTitle: 'Notre Mission',
        mission:
          'Fournir des solutions chimiques de haute qualité grâce à une maîtrise technique approfondie, une recherche dédiée, une exécution efficace et une approche orientée client.',
        valuesTitle: 'Nos Valeurs Fondamentales',
        values: [
          {
            title: 'Excellence technique',
            description: 'Une chimie rigoureuse, une exécution soignée et des décisions fondées sur les données.'
          },
          {
            title: 'Collaboration client',
            description: 'Communication ouverte et directe avec les chimistes chargés de votre projet.'
          },
          {
            title: 'Confidentialité',
            description: 'Protection stricte de vos structures, voies d’accès et données de projet.'
          },
          {
            title: 'Amélioration continue',
            description: 'Chaque projet enrichit nos méthodes synthétiques et notre documentation.'
          }
        ],
        teamTitle: 'Notre Expertise et Notre Équipe',
        teamSubtitle:
          'Trois professionnels expérimentés de l’industrie pharmaceutique collaborant directement avec quatre chimistes de synthèse dédiés.',
        teamGroups: [
          {
            title: 'Trois professionnels pharmaceutiques expérimentés',
            description:
              'Plus d’une décennie d’expérience industrielle en synthèse d’API, synthèse sur mesure et développement de procédés.',
            highlights: 'Synthèse d’API · Synthèse sur mesure · Développement de procédés · Direction de projets'
          },
          {
            title: 'Quatre chimistes de synthèse dédiés',
            description:
              'Chimistes motivés et hautement qualifiés dédiés à la recherche, la synthèse multi-étapes, l’optimisation et l’exécution.',
            highlights: 'Synthèse multi-étapes · Optimisation · Purification · Suivi réactionnel'
          }
        ],
        teamCapabilities: [
          'Chimie hétérocyclique',
          'Synthèse multi-étapes',
          'Recherche de voies (route scouting)',
          'Optimisation réactionnelle',
          'Développement de procédés',
          'Support profilage d’impuretés',
          'Chimie cyanine et BODIPY',
          'Chimie des linkers et conjugaison',
          'Purification et isolement'
        ],
        industriesTitle: 'Secteurs Accompagnés',
        industriesSubtitle: 'Nous collaborons avec les organisations exigeant une chimie fiable, de la découverte au développement.',
        industries: [
          { title: 'Entreprises pharmaceutiques', description: 'Intermédiaires, impuretés et molécules sur mesure pour le développement' },
          { title: 'Fabricants de génériques', description: 'Échantillons d’impuretés et intermédiaires de développement générique' },
          { title: 'CRO et CDMO', description: 'Synthèse complémentaire et chimie spécialisée pour projets partenaires' },
          { title: 'Sociétés de biotechnologie', description: 'Blocs de construction, linkers et sondes pour la découverte' },
          { title: 'Institutions académiques', description: 'Composés sur mesure et colorants pour équipes de recherche' },
          { title: 'Laboratoires de chimie médicinale', description: 'Analogues, squelettes et intermédiaires pour études SAR' },
          { title: 'Laboratoires d’analyse', description: 'Impuretés et substances apparentées pour méthodes analytiques' },
          { title: 'Diagnostics & bio-imagerie', description: 'Fluorophores et colorants prêts pour la conjugaison' },
          { title: 'Chimie fine et de spécialité', description: 'Produits chimiques fins et intermédiaires avancés' }
        ]
      },
      zh: {
        sectionTitle: '公司概览',
        heading: '您值得信赖的药物化学创新合作伙伴',
        intro:
          'Chembros Pharma 是一家专注于药物化学与特种精细化学品的创新企业，致力于为全球制药企业、CRO、CDMO、生物技术公司及科研机构提供定制化学合成、医药中间体、药物杂质合成以及先进荧光分子解决方案。',
        expertise:
          '依托扎实的行业实践经验与科学探索精神，我们汇聚资深制药研发专家与专业有机合成化学家，在严守客户机密与紧密协同的前提下攻克复杂化学合成难题。',
        capabilities:
          '核心技术涵盖原料药及中间体合成、反应工艺优化、杂环化学、多步合成、杂质谱研究支持，以及花菁/BODIPY 荧光染料与生物偶联化学。',
        infrastructure:
          '深厚的行业经验与专注的合成化学团队并肩协作——制定合成方案的专家直接参与并督导实验执行。',
        commitment:
          '严格保护客户的分子结构、合成路线及项目信息，由研发化学家直接与您沟通各阶段进展。',
        visionTitle: '企业愿景',
        vision:
          '成为全球信赖的药物化学与特种化学品合作伙伴，凭借科学专业素养、创新合成方案与可靠的客户协作赢得业界认可。',
        missionTitle: '企业使命',
        mission:
          '通过深厚的技术积累、专注的科研攻关、高效的项目执行与客户至上的服务理念，持续交付高品质的化学解决方案。',
        valuesTitle: '核心价值观',
        values: [
          { title: '技术卓越', description: '严谨的化学逻辑、精细的实验执行以及基于分析数据的科学决策。' },
          { title: '开放协作', description: '直接与负责您项目的研发化学家进行透明、高效的技术沟通。' },
          { title: '严守机密', description: '全方位保护客户的分子结构、合成路线与商业项目细节。' },
          { title: '持续精进', description: '在每个项目中不断迭代优化我们的合成方法与技术文档规范。' }
        ],
        teamTitle: '专家团队与核心技术',
        teamSubtitle: '三位资深制药行业专家与四位专注合成研发的化学家并肩合作。',
        teamGroups: [
          {
            title: '三位资深制药研发专家',
            description: '拥有十余年原料药（API）合成、定制合成及工艺开发实践经验，统筹技术路线与项目管理。',
            highlights: '原料药合成 · 定制合成 · 工艺开发 · 项目统筹'
          },
          {
            title: '四位专注有机合成化学家',
            description: '技术娴熟、高效敬业的合成研发工程师团队，专注多步反应研究、条件优化与实验交付。',
            highlights: '多步有机合成 · 工艺优化 · 分离纯化 · 反应监控'
          }
        ],
        teamCapabilities: [
          '杂环化学',
          '多步有机合成',
          '合成路线设计与评估',
          '反应条件优化',
          '工艺研究与开发',
          '杂质谱分析与合成支持',
          '花菁及 BODIPY 染料化学',
          '连接臂（Linker）与偶联化学',
          '分离与高纯度纯化技术'
        ],
        industriesTitle: '服务行业与客户领域',
        industriesSubtitle: '从早期发现到临床前研发，为重视品质与化学执行力的机构提供稳定支持。',
        industries: [
          { title: '制药企业', description: '提供研发阶段所需的关键中间体、杂质对照品及定制化合物' },
          { title: '仿制药研发企业', description: '支持仿制药一致性评价与工艺研究的杂质样本与中间体' },
          { title: 'CRO 与 CDMO 机构', description: '承接合作伙伴项目的延伸合成及特种化学攻关任务' },
          { title: '生物技术公司', description: '用于药物发现的分子砌块、连接臂与荧光探针分子' },
          { title: '高校与科研院所', description: '为课题组研究提供定制目标分子与特种染料' },
          { title: '药物化学实验室', description: '服务构效关系（SAR）研究的系列类似物与核心骨架' },
          { title: '分析研究实验室', description: '支持分析方法开发与验证的杂质及有关物质对照品' },
          { title: '诊断试剂与生物成像研发', description: '近红外与可见光荧光团及可偶联活化染料' },
          { title: '特种精细化工生产商', description: '特种精细化学品及高附加值高级中间体' }
        ]
      }
    }
  },
  services: [
    {
      id: 'api-pharmaceutical-intermediates',
      slug: 'api-pharmaceutical-intermediates',
      icon: 'FlaskConical',
      image: { url: '/images/structures/rivaroxaban.png', publicId: '' },
      displayOrder: 1,
      isActive: true,
      translations: {
        en: {
          title: 'API & Pharmaceutical Intermediates',
          shortDescription:
            'Key starting materials, heterocyclic intermediates and advanced building blocks, prepared to your specification.',
          fullDescription:
            'A synthesis and sourcing partner for pharmaceutical intermediates and advanced building blocks, with the technical depth to discuss your molecule chemist to chemist.',
          note:
            'Chembros Pharma supplies research and development quantities of intermediates on a project basis. We do not manufacture commercial APIs, and we will state any quality or documentation standard clearly in each proposal.',
          deliverables: [
            'API intermediates',
            'Advanced pharmaceutical intermediates',
            'Key starting materials',
            'Heterocyclic intermediates',
            'Specialty building blocks',
            'Process-related intermediates',
            'Custom preparation of pharmaceutical molecules'
          ],
          approachTitle: 'Our Approach',
          approachPoints: [
            {
              title: 'Synthetic expertise',
              description:
                'Route selection informed by hands-on experience with heterocycles, protecting-group strategies and multistep sequences.'
            },
            {
              title: 'Product consistency',
              description:
                'Defined specifications, controlled reaction conditions and documented work-up and purification for each batch.'
            },
            {
              title: 'Technical communication',
              description:
                'Direct contact with the chemists running your project, with updates at agreed milestones.'
            }
          ],
          ctaLabel: 'Enquire About Intermediates'
        },
        fr: {
          title: 'Intermédiaires API & Pharmaceutiques',
          shortDescription:
            'Matières premières clés, intermédiaires hétérocycliques et blocs de construction avancés préparés selon vos spécifications.',
          fullDescription:
            'Un partenaire de synthèse et d’approvisionnement pour vos intermédiaires pharmaceutiques et blocs de construction avancés, avec l’expertise technique nécessaire pour échanger de chimiste à chimiste.',
          note:
            'Chembros Pharma fournit des quantités de R&D sur une base projet. Nous ne fabriquons pas d’API commerciaux et précisons clairement le standard qualité et documentaire dans chaque proposition.',
          deliverables: [
            'Intermédiaires API',
            'Intermédiaires pharmaceutiques avancés',
            'Matières premières clés (KSM)',
            'Intermédiaires hétérocycliques',
            'Blocs de construction spécialisés',
            'Intermédiaires liés aux procédés',
            'Préparation sur mesure de molécules pharmaceutiques'
          ],
          approachTitle: 'Notre Approche',
          approachPoints: [
            {
              title: 'Expertise synthétique',
              description:
                'Choix des voies guidé par l’expérience pratique des hétérocycles, groupes protecteurs et séquences multi-étapes.'
            },
            {
              title: 'Régularité des lots',
              description:
                'Spécifications définies, conditions maîtrisées et protocoles documentés pour chaque lot.'
            },
            {
              title: 'Communication technique',
              description:
                'Contact direct avec les chimistes en charge du projet et bilans aux jalons convenus.'
            }
          ],
          ctaLabel: 'Demander un Devis Intermédiaires'
        },
        zh: {
          title: '原料药与医药中间体',
          shortDescription:
            '按客户技术指标制备关键起始物料（KSM）、杂环中间体及高级分子砌块。',
          fullDescription:
            '专注于医药中间体与高级砌块的研发合成与供应合作伙伴，由一线化学家直接与您展开深度的技术方案沟通。',
          note:
            'Chembros Pharma 按项目定制供应研发（R&D）用量的医药中间体。我们不从事商业化原料药（API）生产，并在每份项目报价中明确载明质量指标与技术文档规范。',
          deliverables: [
            'API 中间体',
            '高级医药中间体',
            '关键起始物料（KSM）',
            '杂环中间体',
            '特种分子砌块',
            '工艺相关中间体',
            '药物研发分子的定制制备'
          ],
          approachTitle: '执行方法',
          approachPoints: [
            {
              title: '合成技术积淀',
              description: '基于杂环化学、保护基策略及多步合成的丰富实战经验进行科学路线筛选。'
            },
            {
              title: '批次稳定性',
              description: '明确的质量指标、严格受控的反应条件及完整记录的后处理与纯化规程。'
            },
            {
              title: '高效技术沟通',
              description: '与执行项目的研发化学家直接对接，并按约定里程碑及时反馈实验进展。'
            }
          ],
          ctaLabel: '咨询中间体定制'
        }
      }
    },
    {
      id: 'custom-synthesis-contract-research',
      slug: 'custom-synthesis-contract-research',
      icon: 'Atom',
      image: { url: '/images/structures/atorvastatin.png', publicId: '' },
      displayOrder: 2,
      isActive: true,
      translations: {
        en: {
          title: 'Custom Synthesis & Contract Research',
          shortDescription:
            'Multistep and complex-molecule synthesis, route scouting, optimisation and scale-up, run as a collaborative project.',
          fullDescription:
            'We transform challenging synthetic requirements into practical chemical solutions through scientific expertise, flexible project execution, and collaborative problem-solving.',
          deliverables: [
            'Custom organic synthesis',
            'Multistep synthesis',
            'Complex molecule synthesis',
            'Route scouting and synthetic route development',
            'Reaction optimisation',
            'Process development',
            'Scale-up chemistry',
            'Medicinal chemistry support',
            'Novel intermediates and building blocks',
            'Literature-based and customer-provided route development'
          ],
          approachTitle: 'Our Approach',
          approachPoints: [
            {
              title: 'Route scouting',
              description:
                'Literature and patent review, retrosynthetic options and a recommended route with its risks stated plainly.'
            },
            {
              title: 'Optimisation',
              description:
                'Systematic work on conditions, reagents and work-up to improve yield, purity and robustness.'
            },
            {
              title: 'Scale-up',
              description:
                'Moving from milligram feasibility to gram and multigram batches, with lessons captured for the next scale.'
            }
          ],
          ctaLabel: 'Request Custom Synthesis Quote'
        },
        fr: {
          title: 'Synthèse sur Mesure & Recherche sous Contrat',
          shortDescription:
            'Synthèse multi-étapes de molécules complexes, recherche de voies, optimisation et montée en échelle en mode collaboratif.',
          fullDescription:
            'Nous transformons vos exigences synthétiques complexes en solutions chimiques concrètes grâce à notre expertise scientifique, une exécution flexible et une collaboration étroite.',
          deliverables: [
            'Synthèse organique sur mesure',
            'Synthèse multi-étapes',
            'Synthèse de molécules complexes',
            'Recherche de voies de synthèse (route scouting)',
            'Optimisation réactionnelle',
            'Développement de procédés',
            'Chimie de montée en échelle',
            'Support en chimie médicinale',
            'Nouveaux intermédiaires et blocs de construction',
            'Développement sur routes bibliographiques ou fournies par le client'
          ],
          approachTitle: 'Notre Approche',
          approachPoints: [
            {
              title: 'Recherche de voie (route scouting)',
              description:
                'Analyse bibliographique et brevets, options rétrosynthétiques et recommandation argumentée avec évaluation transparente des risques.'
            },
            {
              title: 'Optimisation',
              description:
                'Étude systématique des conditions, réactifs et traitements afin d’améliorer rendement, pureté et robustesse.'
            },
            {
              title: 'Montée en échelle',
              description:
                'Passage de la faisabilité en milligrammes aux lots en grammes et multigrammes avec capitalisation des enseignements.'
            }
          ],
          ctaLabel: 'Demander un Devis Synthèse sur Mesure'
        },
        zh: {
          title: '定制合成与合同研发',
          shortDescription:
            '以深度协作模式承接多步及复杂分子定制合成、路线探索（Route Scouting）、条件优化及实验室放大合成。',
          fullDescription:
            '依托深厚的化学功底、灵活高效的项目机制以及协同攻关精神，我们将高难度的合成需求转化为切实可行的化学交付方案。',
          deliverables: [
            '定制有机合成',
            '多步有机合成',
            '复杂结构分子合成',
            '路线设计与合成路线开发',
            '反应条件优化',
            '工艺研究开发',
            '实验室放大合成（Scale-up）',
            '药物化学研发支持',
            '新型中间体与分子砌块',
            '基于文献或客户指定路线的工艺开发'
          ],
          approachTitle: '执行方法',
          approachPoints: [
            {
              title: '路线探索与评估',
              description: '开展系统的文献与专利检索、逆合成分析，提供优选路线方案并坦诚说明潜在技术风险。'
            },
            {
              title: '反应与工艺优化',
              description: '系统考察反应条件、试剂体系及后处理流程，全面提升收率、纯度与工艺稳健性。'
            },
            {
              title: '平稳放大制备',
              description: '实现从毫克级可行性验证向克级及多克级批次平稳放大，并沉淀工艺参数为后续放大奠基。'
            }
          ],
          ctaLabel: '申请定制合成报价'
        }
      }
    },
    {
      id: 'pharmaceutical-impurity-synthesis',
      slug: 'pharmaceutical-impurity-synthesis',
      icon: 'Microscope',
      image: { url: '/images/structures/dasatinib.png', publicId: '' },
      displayOrder: 3,
      isActive: true,
      translations: {
        en: {
          title: 'Pharmaceutical Impurity Synthesis',
          shortDescription:
            'Process, degradation and related-substance impurities synthesised for analytical research and method development.',
          fullDescription:
            'Well-characterised impurity samples help analytical teams identify, quantify and control what is in their product. We synthesise the impurities you need, with the structural evidence to support them.',
          note:
            'Impurity materials are supplied for research and analytical use. Unless a proposal states otherwise, they are not certified reference materials and have not been qualified for regulatory submission.',
          deliverables: [
            'Process impurities',
            'Degradation impurities',
            'Related substances',
            'Potential impurities',
            'Starting material-related impurities',
            'Intermediate-related impurities',
            'Custom impurity synthesis',
            'Impurity reference standards',
            'Specialised impurity molecules for analytical research'
          ],
          approachTitle: 'Our Approach',
          approachPoints: [
            {
              title: 'Impurity characterisation',
              description:
                'Structural assignment supported by spectroscopic and chromatographic data, as agreed for the project.'
            },
            {
              title: 'Structural accuracy',
              description:
                'Routes designed to give the intended isomer or degradant, not a mixture that only resembles it.'
            },
            {
              title: 'Analytical support',
              description:
                'Purity and identity data presented clearly for your analytical and quality teams.'
            }
          ],
          ctaLabel: 'Request Impurity Synthesis Quote'
        },
        fr: {
          title: 'Synthèse d’Impuretés Pharmaceutiques',
          shortDescription:
            'Impuretés de procédé, de dégradation et substances apparentées synthétisées pour la recherche analytique et le développement de méthodes.',
          fullDescription:
            'Des échantillons d’impuretés bien caractérisés permettent aux équipes analytiques d’identifier, quantifier et maîtriser la qualité de leurs produits. Nous synthétisons les impuretés cibles avec les preuves structurales adaptées.',
          note:
            'Les impuretés sont fournies pour un usage de recherche et d’analyse. Sauf mention explicite dans la proposition, elles ne constituent pas des matériaux de référence certifiés (CRM) et ne sont pas qualifiées pour soumission réglementaire.',
          deliverables: [
            'Impuretés de procédé',
            'Produits de dégradation',
            'Substances apparentées',
            'Impuretés potentielles',
            'Impuretés liées aux matières premières',
            'Impuretés liées aux intermédiaires',
            'Synthèse d’impuretés sur mesure',
            'Étalons d’impuretés pour la R&D',
            'Molécules d’impuretés spécialisées pour la recherche analytique'
          ],
          approachTitle: 'Notre Approche',
          approachPoints: [
            {
              title: 'Caractérisation des impuretés',
              description:
                'Attribution structurale étayée par les données spectroscopiques et chromatographiques convenues.'
            },
            {
              title: 'Exactitude structurale',
              description:
                'Voies de synthèse conçues pour isoler l’isomère ou le dégradant exact, et non un mélange approximatif.'
            },
            {
              title: 'Support analytique',
              description:
                'Données d’identité et de pureté présentées clairement pour vos équipes analytiques et qualité.'
            }
          ],
          ctaLabel: 'Demander un Devis Impuretés'
        },
        zh: {
          title: '药物杂质定制合成',
          shortDescription:
            '定向合成工艺杂质、降解杂质及有关物质，全力支持分析方法开发与定量研究。',
          fullDescription:
            '高质量表征的杂质样本是分析研发团队准确鉴定、定量及控制药品杂质的基石。我们为您定制合成目标杂质，并提供确凿的结构确证证据。',
          note:
            '杂质物料仅供研发及实验室分析方法开发使用。除非报价方案另有书面明确约定，所供样本并非法定有证标准物质（CRM），未经药政注册申报资质认证。',
          deliverables: [
            '工艺杂质（Process impurities）',
            '降解杂质（Degradation impurities）',
            '有关物质（Related substances）',
            '潜在基因毒性/工艺杂质',
            '起始物料相关杂质',
            '中间体相关杂质',
            '定制杂质合成',
            '研发用杂质对照样品',
            '专用于分析研究的高难度杂质分子'
          ],
          approachTitle: '执行方法',
          approachPoints: [
            {
              title: '严谨结构确证',
              description: '按项目约定提供完整的波谱与色谱表征数据，确保结构归属明确无误。'
            },
            {
              title: '异构体级结构精度',
              description: '专门设计定向合成路线以获得唯一确定的目标异构体或降解物，杜绝含混混合物。'
            },
            {
              title: '清晰的分析数据交付',
              description: '为您的分析及质量团队提供规范详实的纯度与结构证明文件。'
            }
          ],
          ctaLabel: '申请杂质定制报价'
        }
      }
    },
    {
      id: 'fluorescent-dyes-specialty-fluorophores',
      slug: 'fluorescent-dyes-specialty-fluorophores',
      icon: 'Dna',
      image: { url: '/images/structures/ir-780-iodide.png', publicId: '' },
      displayOrder: 4,
      isActive: true,
      translations: {
        en: {
          title: 'Fluorescent Dyes & Specialty Fluorophores',
          shortDescription:
            'Cyanine, NIR, BODIPY and rhodamine dyes, probes and conjugation-ready fluorophores made to order.',
          fullDescription:
            'Specialised synthesis of fluorescent molecules, from visible-range probes to near-infrared cyanines, with the functional handles your application needs.',
          deliverables: [
            'Cyanine dyes (Cy5 and Cy7 derivatives)',
            'Near-infrared & heptamethine cyanine dyes',
            'BODIPY and Aza-BODIPY dyes',
            'Rhodamine and silicon-rhodamine derivatives',
            'Fluorescent probes & intermediates',
            'Functionalised dyes & linker chemistry',
            'Custom fluorescent molecule synthesis & conjugation'
          ],
          applicationsTitle: 'Fluorophore Applications',
          applications: [
            'Biomedical imaging',
            'Molecular diagnostics research',
            'Fluorescence microscopy',
            'Bioimaging research',
            'Chemical biology',
            'Optical sensing',
            'Life science research'
          ],
          conjugationHandles: 'Conjugation handles available: carboxylic acid, NHS ester, maleimide, azide, alkyne and amine.',
          approachTitle: 'Our Approach',
          approachPoints: [
            {
              title: 'Across the spectrum',
              description:
                'Visible to near-infrared scaffolds, chosen and modified for your excitation and emission window.'
            },
            {
              title: 'Ready to conjugate',
              description:
                'Carboxylic acid, NHS ester, maleimide, azide, alkyne and amine handles, with linkers sized to your application.'
            },
            {
              title: 'Careful purification',
              description:
                'Chromatographic purification and handling suited to light- and moisture-sensitive dyes.'
            }
          ],
          ctaLabel: 'Discuss Your Fluorescent Dye Project'
        },
        fr: {
          title: 'Colorants Fluorescents & Fluorophores de Spécialité',
          shortDescription:
            'Colorants cyanines, PIR, BODIPY et rhodamines, sondes et fluorophores prêts pour la conjugaison préparés sur commande.',
          fullDescription:
            'Synthèse spécialisée de molécules fluorescentes, des sondes dans le visible aux cyanines proche infrarouge (PIR), dotées des groupements fonctionnels adaptés à votre application.',
          deliverables: [
            'Colorants cyanines (dérivés Cy5 et Cy7)',
            'Colorants proche infrarouge et heptaméthine cyanines',
            'Colorants BODIPY et Aza-BODIPY',
            'Dérivés rhodamine et silicium-rhodamine',
            'Sondes fluorescentes et intermédiaires',
            'Colorants fonctionnalisés et chimie des linkers',
            'Synthèse sur mesure et conjugaison de fluorophores'
          ],
          applicationsTitle: 'Applications des Fluorophores',
          applications: [
            'Imagerie biomédicale',
            'Recherche en diagnostic moléculaire',
            'Microscopie de fluorescence',
            'Recherche en bio-imagerie',
            'Biologie chimique',
            'Capteurs optiques',
            'Sciences de la vie'
          ],
          conjugationHandles:
            'Fonctions de conjugaison disponibles : acide carboxylique, ester NHS, maléimide, azoture, alcyne et amine.',
          approachTitle: 'Notre Approche',
          approachPoints: [
            {
              title: 'Sur tout le spectre',
              description:
                'Squelettes du visible au proche infrarouge sélectionnés et modifiés selon votre fenêtre d’excitation et d’émission.'
            },
            {
              title: 'Prêts à conjuguer',
              description:
                'Groupements acide carboxylique, ester NHS, maléimide, azoture, alcyne et amine avec linkers adaptés.'
            },
            {
              title: 'Purification soignée',
              description:
                'Purification chromatographique et manipulation adaptées aux colorants sensibles à la lumière et à l’humidité.'
            }
          ],
          ctaLabel: 'Discuter de Votre Projet Fluorophore'
        },
        zh: {
          title: '荧光染料与特种荧光团',
          shortDescription:
            '按需合成花菁（Cyanine）、近红外（NIR）、BODIPY、罗丹明系列染料及可偶联活化荧光探针。',
          fullDescription:
            '专注于从可见光探针到近红外花菁染料的特种荧光分子合成，并按您的偶联体系引入精准的功能性活性基团。',
          deliverables: [
            '花菁染料（Cy5 及 Cy7 衍生物）',
            '近红外及七甲川花菁染料',
            'BODIPY 与氮杂 BODIPY（Aza-BODIPY）染料',
            '罗丹明及硅基罗丹明（Si-Rhodamine）衍生物',
            '荧光探针与染料关键中间体',
            '功能化修饰染料与连接臂（Linker）化学',
            '定制荧光分子合成与药物偶联设计'
          ],
          applicationsTitle: '主要科研应用方向',
          applications: [
            '生物医学成像研究',
            '分子诊断研发',
            '荧光显微成像',
            '生物活体成像研究',
            '化学生物学研究',
            '光学传感',
            '生命科学研究'
          ],
          conjugationHandles: '可选偶联活性基团：羧酸（-COOH）、NHS 活化酯、马来酰亚胺、叠氮（Azide）、炔基及氨基。',
          approachTitle: '执行方法',
          approachPoints: [
            {
              title: '全波段光谱覆盖',
              description: '覆盖可见光至近红外波段分子骨架，根据客户激发与发射波长窗口定向修饰优化。'
            },
            {
              title: '即用型生物偶联接口',
              description: '灵活引入羧酸、NHS 酯、马来酰亚胺、叠氮、炔基及氨基反应把手，并按需调节连接链长度。'
            },
            {
              title: '精细纯化与避光防护',
              description: '针对光敏及湿敏型荧光染料采取专项色谱纯化与避光干燥封装工艺。'
            }
          ],
          ctaLabel: '洽谈您的荧光染料项目'
        }
      }
    },
    {
      id: 'specialty-fine-chemicals',
      slug: 'specialty-fine-chemicals',
      icon: 'Layers',
      image: { url: '/images/structures/fluorescein.png', publicId: '' },
      displayOrder: 5,
      isActive: true,
      translations: {
        en: {
          title: 'Specialty & Fine Chemicals',
          shortDescription:
            'Fine chemicals, heterocycles and functionalised aromatics for research and development, small to medium scale.',
          fullDescription:
            'Flexible synthesis and selected sourcing of specialty organic compounds and building blocks, for research teams that need something not found in a catalogue.',
          deliverables: [
            'Fine chemicals',
            'Specialty organic compounds',
            'Heterocyclic compounds',
            'Functionalised aromatic compounds',
            'Advanced intermediates',
            'Research chemicals',
            'Custom chemical building blocks',
            'Selected chemical sourcing and development'
          ],
          approachTitle: 'Our Approach',
          approachPoints: [
            {
              title: 'Flexible scope',
              description:
                'From a few hundred milligrams for screening to larger batches for development, as feasibility allows.'
            },
            {
              title: 'Feasibility first',
              description:
                'An honest early answer on whether, how and how quickly a compound can be made.'
            },
            {
              title: 'Documented supply',
              description:
                'Each batch accompanied by the analytical data agreed in the proposal.'
            }
          ],
          ctaLabel: 'Request a Specialty Chemical Quote'
        },
        fr: {
          title: 'Chimie Fine & Produits de Spécialité',
          shortDescription:
            'Produits de chimie fine, hétérocycles et aromatiques fonctionnalisés pour la R&D, de petite à moyenne échelle.',
          fullDescription:
            'Synthèse flexible et approvisionnement ciblé de composés organiques de spécialité et blocs de construction introuvables sur étagère.',
          deliverables: [
            'Produits chimiques fins',
            'Composés organiques de spécialité',
            'Composés hétérocycliques',
            'Composés aromatiques fonctionnalisés',
            'Intermédiaires avancés',
            'Produits chimiques de recherche',
            'Blocs de construction sur mesure',
            'Sourcing sélectif et développement chimique'
          ],
          approachTitle: 'Notre Approche',
          approachPoints: [
            {
              title: 'Échelle modulable',
              description:
                'De quelques centaines de milligrammes pour le criblage à des lots plus importants selon faisabilité.'
            },
            {
              title: 'Faisabilité d’abord',
              description:
                'Une réponse rapide et réaliste sur la faisabilité technique, la voie et les délais de synthèse.'
            },
            {
              title: 'Traçabilité documentée',
              description:
                'Chaque lot livré avec les données analytiques convenues dans la proposition.'
            }
          ],
          ctaLabel: 'Demander un Devis Chimie Fine'
        },
        zh: {
          title: '特种与精细化学品',
          shortDescription:
            '为研发团队提供小试至中试规模的特种精细化学品、杂环砌块及功能化芳烃衍生物。',
          fullDescription:
            '提供灵活的特种有机化合物及核心分子砌块定制合成与精选溯源开发，满足标准试剂目录无法覆盖的科研需求。',
          deliverables: [
            '精细化学品',
            '特种有机化合物',
            '杂环砌块化合物',
            '功能化芳香族化合物',
            '高级合成中间体',
            '科研用化学试剂',
            '定制化学分子砌块',
            '精选化学品定制开发与采购'
          ],
          approachTitle: '执行方法',
          approachPoints: [
            {
              title: '灵活的交付规模',
              description: '根据研发可行性，支持从数百毫克筛选样本到更大规模工艺开发批次的弹性供应。'
            },
            {
              title: '可行性先行评估',
              description: '在立项初期诚实客观地评估合成可行性、路线方案及预期交付周期。'
            },
            {
              title: '规范化数据随货交付',
              description: '每批样品均随附项目提案中书面约定的全套分析检测数据。'
            }
          ],
          ctaLabel: '申请特种化学品报价'
        }
      }
    }
  ],
  whyChooseUs: {
    translations: {
      en: {
        title: 'Why Choose Chembros Pharma',
        subtitle: 'An experienced, hands-on team that treats your project as a collaboration.',
        items: [
          {
            title: 'Experienced pharmaceutical professionals',
            description:
              'Leadership backed by substantial experience in API synthesis, process development and custom chemistry.'
          },
          {
            title: 'Dedicated chemistry team',
            description:
              'A focused team of skilled and motivated chemists who own the execution of your project.'
          },
          {
            title: 'Customised solutions',
            description:
              'Flexible approaches tailored to the structure, scale and timeline of each project.'
          },
          {
            title: 'Specialised chemistry expertise',
            description:
              'Pharmaceutical intermediates, impurity synthesis, fluorescent dyes and specialty chemicals under one roof.'
          },
          {
            title: 'Collaborative approach',
            description:
              'Direct technical communication and customer-oriented project management, from enquiry to delivery.'
          },
          {
            title: 'Commitment to quality',
            description:
              'Reaction monitoring, documentation, analytical evaluation and continuous process improvement.'
          }
        ]
      },
      fr: {
        title: 'Pourquoi Choisir Chembros Pharma',
        subtitle: 'Une équipe expérimentée et impliquée qui aborde chaque projet comme un véritable partenariat.',
        items: [
          {
            title: 'Professionnels pharmaceutiques expérimentés',
            description:
              'Une direction dotée d’une solide expérience en synthèse d’API, développement de procédés et chimie sur mesure.'
          },
          {
            title: 'Équipe chimique dédiée',
            description:
              'Des chimistes qualifiés et motivés qui assurent directement l’exécution de votre projet.'
          },
          {
            title: 'Solutions personnalisées',
            description:
              'Approches flexibles adaptées à la structure, à l’échelle et au calendrier de chaque projet.'
          },
          {
            title: 'Expertise chimique spécialisée',
            description:
              'Intermédiaires pharmaceutiques, synthèse d’impuretés, colorants fluorescents et chimie fine réunis.'
          },
          {
            title: 'Approche collaborative',
            description:
              'Communication technique directe et suivi centré client, de la demande initiale à la livraison.'
          },
          {
            title: 'Engagement qualité',
            description:
              'Suivi réactionnel, documentation rigoureuse, évaluation analytique et amélioration continue.'
          }
        ]
      },
      zh: {
        title: '为什么选择 Chembros Pharma',
        subtitle: '一支务实精干、将您的研发项目视为深度协作伙伴关系的专业团队。',
        items: [
          {
            title: '资深制药专业领衔',
            description: '管理与核心研发由具备多年 API 合成、工艺开发及定制化学经验的专家亲自统筹。'
          },
          {
            title: '专注高效的化学团队',
            description: '由训练有素、富于钻研精神的合成化学家组成专职团队，切实保障项目落地执行。'
          },
          {
            title: '量身定制解决方案',
            description: '依据每个目标分子的结构特点、需求规模与交期要求制定灵活研发策略。'
          },
          {
            title: '多元专长一体化平台',
            description: '医药中间体、杂质合成、荧光染料及特种精细化学品研发能力集于一体。'
          },
          {
            title: '紧密协同的工作方式',
            description: '从询盘评估到交付全过程保持直接技术对话与以客户为中心的高效项目管理。'
          },
          {
            title: '严苛的质量承诺',
            description: '贯穿反应中控、批记录归档、分析表征与持续工艺优化的质量管控准则。'
          }
        ]
      }
    }
  },
  researchDevelopment: {
    image: { url: '/images/lab/lab-fume-hood.jpg', publicId: '' },
    secondaryImage: { url: '/images/lab/lab-rotovap.jpg', publicId: '' },
    translations: {
      en: {
        title: 'Research & Development',
        headline: 'Sound Chemistry Grounded in Data and Collaboration.',
        description:
          'Quality and technical discipline are built into how we plan, run, check and record every reaction. From literature and patent route evaluation to scalable purification and customer-specific documentation, our chemists combine scientific curiosity with practical synthetic execution.',
        equipmentTitle: 'Technical & Synthetic Capabilities',
        equipmentList: [
          'Literature research & route evaluation (retrosynthetic analysis)',
          'Structured reaction optimisation & reagent screening',
          'In-process TLC & chromatographic reaction monitoring',
          'Intermediate structural confirmation prior to subsequent steps',
          'Crystallisation, extraction & chromatographic purification',
          'HPLC, LC-MS, 1H/13C NMR, IR & UV-Vis / fluorescence characterisation'
        ]
      },
      fr: {
        title: 'Recherche & Développement',
        headline: 'Une Chimie Rigoureuse Fondée sur les Données et la Collaboration.',
        description:
          'La maîtrise technique s’intègre dès la planification, l’exécution et le suivi de chaque réaction. De la recherche bibliographique et l’évaluation des voies jusqu’à la purification et la documentation projet, nos chimistes allient curiosité scientifique et efficacité synthétique.',
        equipmentTitle: 'Capacités Techniques et Synthétiques',
        equipmentList: [
          'Recherche bibliographique et évaluation rétrosynthétique des voies',
          'Optimisation structurée des réactions et criblage de réactifs',
          'Suivi en cours de synthèse par CCM et chromatographie',
          'Confirmation structurale des intermédiaires avant l’étape suivante',
          'Purification par cristallisation, extraction et chromatographie',
          'Caractérisation HPLC, LC-MS, RMN 1H/13C, IR et UV-Vis / fluorescence'
        ]
      },
      zh: {
        title: '研究与开发',
        headline: '以严谨科学数据为依据，推动高效协同化学研发。',
        description:
          '我们将科学严谨性与质量意识融入每一条反应路线的设计、实验执行、中控检测与数据记录全过程。从文献专利调研与逆合成评估到高纯度分离纯化及定制报告交付，研发团队将科研探索与稳健交付深度结合。',
        equipmentTitle: '核心研发与合成技术能力',
        equipmentList: [
          '文献专利调研与多路线逆合成可行性评估',
          '系统化的反应条件优化与试剂配比筛选',
          'TLC 与色谱实时反应进程中控（IPC）',
          '关键反应中间体的及时结构确证',
          '结晶、萃取及制备色谱分离纯化工艺',
          'HPLC、LC-MS、1H/13C 核磁共振、红外及荧光光谱表征支持'
        ]
      }
    }
  },
  qualityAssurance: {
    image: { url: '/images/lab/lab-workstation.jpg', publicId: '' },
    translations: {
      en: {
        title: 'Quality & Technical Capabilities',
        headline: 'Quality is built into how we plan, run, check and record every reaction, not inspected in at the end.',
        description:
          'Identity and purity are established with techniques suited to each compound and requirement. Techniques are used in-house or through qualified partner laboratories; which techniques apply, and where they are performed, is confirmed in writing in each project proposal before work begins.',
        techniquesTitle: 'Analytical Characterisation Techniques',
        techniques: [
          'HPLC',
          'LC-MS',
          '1H and 13C NMR',
          'TLC',
          'Melting point',
          'IR',
          'UV-Vis / fluorescence (dyes)'
        ],
        dataPackageTitle: 'Typical Data Package',
        dataPackage: [
          'Analytical data supporting identity and purity, as agreed',
          'Certificate of analysis',
          'Project summary describing the route and key observations'
        ],
        pillars: [
          {
            title: 'Literature research & route evaluation',
            description:
              'Literature and patent review, retrosynthetic analysis and comparison of candidate routes before any work starts.'
          },
          {
            title: 'Reaction optimisation',
            description:
              'Structured screening of conditions, reagents and stoichiometry to improve yield, selectivity and robustness.'
          },
          {
            title: 'Reaction monitoring',
            description:
              'TLC and chromatographic monitoring of each step so decisions are made on data, not timing.'
          },
          {
            title: 'Intermediate characterisation',
            description:
              'Identity of key intermediates confirmed before the next step is committed.'
          },
          {
            title: 'Purification & isolation',
            description:
              'Crystallisation, extraction and chromatographic purification matched to the compound.'
          },
          {
            title: 'Analytical evaluation',
            description:
              'Purity and identity assessed against the specification agreed with the customer.'
          },
          {
            title: 'Batch documentation',
            description:
              'Records of materials, conditions, observations and results for every batch.'
          },
          {
            title: 'Process improvement',
            description:
              'Lessons from each run captured to make the next batch faster, cleaner and safer.'
          },
          {
            title: 'Customer-specific documentation',
            description:
              'Reports, data packages and certificates of analysis in the format your project needs.'
          }
        ]
      },
      fr: {
        title: 'Qualité & Capacités Techniques',
        headline: 'La qualité est intégrée dès la planification, la conduite et le suivi de chaque réaction, et non contrôlée uniquement à la fin.',
        description:
          'L’identité et la pureté sont établies par les techniques adaptées à chaque molécule, en interne ou via des laboratoires partenaires qualifiés. La liste exacte des analyses est confirmée par écrit dans chaque proposition avant le démarrage.',
        techniquesTitle: 'Techniques de Caractérisation Analytique',
        techniques: [
          'HPLC',
          'LC-MS',
          'RMN 1H et 13C',
          'CCM (TLC)',
          'Point de fusion',
          'Spectroscopie IR',
          'UV-Vis / fluorescence (colorants)'
        ],
        dataPackageTitle: 'Dossier Analytique Type',
        dataPackage: [
          'Données analytiques confirmant identité et pureté selon l’accord',
          'Certificat d’analyse (CoA)',
          'Synthèse de projet décrivant la voie retenue et les observations clés'
        ],
        pillars: [
          {
            title: 'Recherche bibliographique & évaluation de voie',
            description: 'Revue bibliographique et brevets, analyse rétrosynthétique et comparaison des voies avant lancement.'
          },
          {
            title: 'Optimisation des réactions',
            description: 'Criblage structuré des conditions, réactifs et stœchiométrie pour améliorer rendement et sélectivité.'
          },
          {
            title: 'Suivi réactionnel',
            description: 'Contrôle CCM et chromatographique de chaque étape afin de décider sur la base de données réelles.'
          },
          {
            title: 'Caractérisation des intermédiaires',
            description: 'Identité des intermédiaires clés vérifiée avant d’engager l’étape suivante.'
          },
          {
            title: 'Purification & isolement',
            description: 'Cristallisation, extraction et chromatographie adaptées aux propriétés du composé.'
          },
          {
            title: 'Évaluation analytique',
            description: 'Pureté et identité évaluées par rapport aux spécifications convenues avec le client.'
          },
          {
            title: 'Documentation de lot',
            description: 'Enregistrement des matières, conditions, observations et résultats pour chaque lot.'
          },
          {
            title: 'Amélioration des procédés',
            description: 'Capitalisation de chaque essai pour rendre le lot suivant plus rapide, plus propre et plus sûr.'
          },
          {
            title: 'Documentation sur mesure',
            description: 'Rapports, dossiers analytiques et certificats d’analyse au format requis par votre projet.'
          }
        ]
      },
      zh: {
        title: '质量保证与技术能力',
        headline: '质量贯穿于每一条反应的设计、操作、中控与记录全过程，而非仅仅依靠终端检验。',
        description:
          '针对具体化合物结构与研发要求，通过自主实验室或经资质审核的合作检测机构开展结构与纯度表征；项目启动前均会在书面提案中明确分析检测方案与执行机构。',
        techniquesTitle: '分析表征检测技术',
        techniques: [
          'HPLC 高效液相色谱',
          'LC-MS 液质联用',
          '1H 与 13C 核磁共振（NMR）',
          'TLC 薄层色谱监控',
          '熔点测定',
          '红外光谱（IR）',
          '紫外-可见及荧光光谱（适用于染料）'
        ],
        dataPackageTitle: '标准交付数据包',
        dataPackage: [
          '按项目约定确认结构与纯度的原始分析测试数据',
          '产品分析证书（Certificate of Analysis / CoA）',
          '涵盖合成路线及关键实验观察的项目总结报告'
        ],
        pillars: [
          {
            title: '文献调研与路线评估',
            description: '立项前完成系统的文献专利检索、逆合成分析及多条候选路线对比评估。'
          },
          {
            title: '反应条件优化',
            description: '结构化筛选反应条件、试剂与当量比，全面提升收率、选择性与工艺稳健性。'
          },
          {
            title: '全程反应监控',
            description: '每步反应均结合 TLC 与色谱监测，以实测分析数据而非经验时间节点做出科学判断。'
          },
          {
            title: '中间体结构确证',
            description: '确保关键反应中间体结构确证无误后再推进后续合成步骤。'
          },
          {
            title: '分离纯化工艺',
            description: '结合分子理化特性选用重结晶、萃取及柱层析等精准纯化方案。'
          },
          {
            title: '成品分析评价',
            description: '严格按照客户书面确认的质量标准开展终产品纯度与结构核验。'
          },
          {
            title: '批记录与可追溯性',
            description: '完整记录每一批次的原辅料、工艺参数、实验现象及检测结果。'
          },
          {
            title: '持续工艺改进',
            description: '总结每次合成实践经验，使后续放大批次更高效、更纯净、更安全。'
          },
          {
            title: '定制化交付文档',
            description: '按照客户项目要求格式编制实验报告、谱图数据包及分析证书（CoA）。'
          }
        ]
      }
    }
  },
  workingProcess: {
    translations: {
      en: {
        title: 'How a Custom Synthesis Project Runs',
        subtitle: 'Clear stages, agreed milestones and direct contact with the chemists doing the work.',
        steps: [
          {
            stepNumber: '01',
            title: 'Enquiry',
            description: 'Share a structure, CAS number or specification, under NDA if you prefer.'
          },
          {
            stepNumber: '02',
            title: 'Feasibility',
            description: 'We review literature, routes and materials and identify the key risks.'
          },
          {
            stepNumber: '03',
            title: 'Proposal',
            description: 'Route outline, quantity, indicative timeline and price.'
          },
          {
            stepNumber: '04',
            title: 'Synthesis',
            description: 'Execution with in-process monitoring and milestone updates.'
          },
          {
            stepNumber: '05',
            title: 'Analysis',
            description: 'Characterisation against the agreed specification.'
          },
          {
            stepNumber: '06',
            title: 'Delivery',
            description: 'Material shipped with its analytical data and project report.'
          }
        ]
      },
      fr: {
        title: 'Déroulement d’un Projet de Synthèse',
        subtitle: 'Des étapes claires, des jalons convenus et un contact direct avec les chimistes chargés du projet.',
        steps: [
          {
            stepNumber: '01',
            title: 'Enquiry',
            description: 'Partagez une structure, un numéro CAS ou une spécification, sous NDA si souhaité.'
          },
          {
            stepNumber: '02',
            title: 'Faisabilité',
            description: 'Revue bibliographique, étude des voies d’accès, matières premières et risques clés.'
          },
          {
            stepNumber: '03',
            title: 'Proposition',
            description: 'Schéma de synthèse, quantité, délai indicatif et devis détaillé.'
          },
          {
            stepNumber: '04',
            title: 'Synthèse',
            description: 'Exécution au laboratoire avec suivi en cours de réaction et points d’étape.'
          },
          {
            stepNumber: '05',
            title: 'Analyse',
            description: 'Caractérisation complète selon les spécifications convenues.'
          },
          {
            stepNumber: '06',
            title: 'Livraison',
            description: 'Expédition du composé avec son dossier analytique et son rapport de projet.'
          }
        ]
      },
      zh: {
        title: '定制合成项目协作流程',
        subtitle: '清晰的六个阶段、明确的项目里程碑，由一线研发化学家直接与您高效对接。',
        steps: [
          {
            stepNumber: '01',
            title: '需求询盘',
            description: '提交目标分子结构、CAS 号或技术指标，可根据需要签署保密协议（NDA）。'
          },
          {
            stepNumber: '02',
            title: '可行性评估',
            description: '系统评估文献路线、原料可及性与合成工艺路线，并明确关键技术风险。'
          },
          {
            stepNumber: '03',
            title: '方案与报价',
            description: '提供合成路线纲要、交付数量、参考周期与正式书面报价。'
          },
          {
            stepNumber: '04',
            title: '实验合成',
            description: '严密推进实验室合成执行，全过程监控反应进度并按里程碑汇报进展。'
          },
          {
            stepNumber: '05',
            title: '分析表征',
            description: '对照双方书面约定的质量指标，完成结构确证与纯度全面分析检测。'
          },
          {
            stepNumber: '06',
            title: '样品交付',
            description: '安全封装发运合格样品，并随附完整分析检测谱图与项目总结报告。'
          }
        ]
      }
    }
  },
  cta: {
    translations: {
      en: {
        headline: 'Have a molecule in mind?',
        description:
          'Tell us about the structure, quantity and timeline. A chemist will review it and reply with questions or a proposal.',
        buttonLabel: 'Request a Quote'
      },
      fr: {
        headline: 'Vous avez une molécule en projet ?',
        description:
          'Indiquez-nous la structure, la quantité et le calendrier. Un chimiste étudiera votre demande et vous répondra avec une proposition.',
        buttonLabel: 'Demander un Devis'
      },
      zh: {
        headline: '有待合成的目标分子吗？',
        description:
          '欢迎向我们提供分子结构、需求数量与交付周期，研发化学家将直接评估可行性并回复方案与报价。',
        buttonLabel: '申请报价'
      }
    }
  },
  footer: {
    translations: {
      en: {
        description:
          'Precision Chemistry. Reliable Partnerships. Innovative Solutions. Custom synthesis, API intermediates, pharmaceutical impurities, fluorescent dyes and specialty chemicals.',
        copyright: '© 2026 Chembros Pharma. All rights reserved. Supplied for research, analytical and development use only.'
      },
      fr: {
        description:
          'Chimie de Précision. Partenariats Fiables. Solutions Innovantes. Synthèse sur mesure, intermédiaires API, impuretés, fluorophores et chimie fine.',
        copyright: '© 2026 Chembros Pharma. Tous droits réservés. Fourni exclusivement pour la recherche, l’analyse et le développement.'
      },
      zh: {
        description:
          '精密化学 · 可靠伙伴 · 创新方案。专注于定制合成、原料药中间体、药物杂质、荧光染料及特种精细化学品研发供应。',
        copyright: '© 2026 Chembros Pharma 版权所有。所有产品仅供科研、分析及开发用途。'
      }
    }
  },
  legal: {
    privacyPolicy: {
      en: `1. What We Collect Through Inquiry Forms
When you submit a Contact Us message or a Request a Quote form on www.chembrospharma.com, we collect your name, organisation, business email address, optional telephone number, country or subject, technical project details, and any supporting files you choose to upload.

2. How We Use Your Information
We use submitted information strictly to evaluate your enquiry, assess technical feasibility, prepare a proposal or quotation, and communicate directly with you regarding your project. We never sell, rent, or share inquiry details for marketing, behavioral tracking, or automated mailing lists.

3. Confidential Technical Information
Client molecular structures, synthetic routes, target specifications, CAS queries, and project details are treated as confidential; access is restricted to the authorised Chembros Pharma project team. Mutual Non-Disclosure Agreements (NDAs) are available on request before or alongside technical discussions.

4. How Records and Uploaded Files Are Stored
All website submissions are transferred over encrypted HTTPS/TLS connections. Inquiry records are stored in our restricted MongoDB Atlas database, while optional supporting files attached to quote requests are stored in non-public, access-restricted server directories and are deleted when no longer required or upon request. Browser local storage is used strictly for your language preference ("chembros_lang"), without third-party advertising cookies or analytics trackers.

5. Security & Applicable Data Protection Rights
Chembros Pharma protects submitted data through server-side validation, input sanitization, file-signature verification, rate limiting, and authenticated administrator controls. In accordance with applicable data protection laws—including India's Digital Personal Data Protection Act, 2023 (DPDP Act, 2023)—you may ask to access, correct, update, or erase your submitted information at any time.

6. Privacy Contact Details
To exercise your choices or ask questions about privacy and confidentiality, please write to enquiries@chembrospharma.com (or visit www.chembrospharma.com) with your name, submitted email address, and enquiry reference.`,
      fr: `1. Données Collectées via nos Formulaires
Lorsque vous soumettez un message de contact ou une demande de devis sur www.chembrospharma.com, nous collectons votre nom, organisation, adresse e-mail professionnelle, téléphone (optionnel), objet, détails techniques du projet et les pièces jointes que vous choisissez de téléverser.

2. Finalité et Utilisation
Ces informations sont utilisées exclusivement pour évaluer votre demande, étudier la faisabilité technique, préparer une proposition et vous répondre directement. Nous ne vendons ni ne partageons aucune donnée à des fins commerciales ou publicitaires.

3. Informations Techniques Confidentielles
Les structures moléculaires, voies de synthèse, spécifications et détails de projets sont traités comme strictement confidentiels ; leur accès est limité à l’équipe projet autorisée de Chembros Pharma. Un accord de confidentialité (NDA) mutuel est disponible sur simple demande.

4. Stockage Sécurisé et Absence de Traceurs
Toutes les soumissions transitent via HTTPS/TLS. Les demandes sont enregistrées dans notre base de données MongoDB Atlas à accès restreint et les fichiers joints sont conservés hors répertoire web public, puis supprimés lorsqu’ils ne sont plus nécessaires ou sur demande. Le stockage local conserve uniquement votre choix de langue (« chembros_lang »), sans traceur publicitaire.

5. Droits d’Accès, Rectification et Suppression
Conformément aux législations applicables en matière de protection des données (y compris le Digital Personal Data Protection Act, 2023), vous pouvez demander à tout moment l’accès, la correction ou la suppression de vos données en écrivant à enquiries@chembrospharma.com.`,
      zh: `1. 通过咨询与报价表单收集的信息
当您在 www.chembrospharma.com 提交“联系我们”或“申请报价”表单时，我们会收集您的姓名、所属机构、企业电子邮箱、联系电话（选填）、咨询主题、项目技术说明及您自愿上传的参考附件。

2. 信息使用目的
上述信息仅用于评估您的化学需求、开展技术可行性分析、编制项目提案或报价并与您直接沟通。我们绝不出售、出租或将您的信息用于商业营销或第三方追踪。

3. 保密技术信息保护
客户提交的分子结构、合成路线、质量指标及项目详情均严格保密，仅限授权研发及管理团队成员查阅；可应客户要求签署双方保密协议（NDA）。

4. 数据与文件存储方式
所有数据均通过 HTTPS/TLS 加密传输，咨询记录存储于受限访问的 MongoDB Atlas 数据库中，随报价表单上传的文件保存在非公开受保护的服务器目录中，并在项目无需留存或应您请求时予以删除。浏览器本地存储仅用于记录界面语言偏好（chembros_lang），本网站不使用广告或访问行为追踪器。

5. 您的隐私权利与联系方式
根据适用的数据保护法律法规（包括《2023年印度数字个人数据保护法》Digital Personal Data Protection Act, 2023），您可随时致函 enquiries@chembrospharma.com 请求查阅、更正或删除您提交的信息。`
    },
    terms: {
      en: `1. Acceptance & Website Usage
By accessing www.chembrospharma.com, you agree to comply with these Terms & Conditions and applicable laws. This informational website and quotation portal must not be subjected to unauthorized automated scraping, security probing, or unlawful uploads.

2. Research, Analytical & Development Use Only
All products and compounds presented on this website—including drug-related research compounds, impurity materials, fluorescent dyes, and custom-synthesized molecules—are supplied strictly for laboratory research, analytical, and development use only. They are NOT intended for human or veterinary use, therapeutic administration, clinical trials, or household application. Drug-related compounds are research materials, not commercial APIs. Some listed molecules may still be subject to patent rights in certain jurisdictions; supply is subject to the patent and regulatory position in the customer's country.

3. Product Information, Technical Specifications & Images
Chemical names, CAS numbers, molecular formulas, molecular weights (average molecular weight of the structure shown including counter-ions where applicable), class descriptions, and structural diagrams are provided for technical reference. Unless a written proposal states otherwise, impurity materials are supplied for research and analytical use and are not qualified as certified reference materials (CRMs) for regulatory submission. Final batch specifications and analytical packages are defined in the written project proposal and Certificate of Analysis.

4. Quotations & Commercial Terms
This website does not provide online checkout or electronic payment processing. Confirmed pricing, batch size, analytical testing scope, lead time, and commercial terms are issued solely by formal written quotation via enquiries@chembrospharma.com.

5. Confidentiality & Intellectual Property
All Chembros Pharma branding, logos, text, and chemical documentation remain the intellectual property of Chembros Pharma. Any molecular structures, specifications, and attachments submitted by customers via enquiry forms remain the confidential property of the submitting organisation.

6. Governing Law & Contact
These Terms & Conditions are governed by applicable Indian law. Any questions regarding these terms or product supply terms may be directed to enquiries@chembrospharma.com.`,
      fr: `1. Utilisation du Site Web
En accédant au site www.chembrospharma.com, vous acceptez les présentes Conditions Générales. Toute tentative d’extraction automatisée non autorisée ou d’accès illicite au système est interdite.

2. Usage Strictement Réservé à la Recherche, l’Analyse et le Développement
Tous les produits présentés sur ce site (composés de recherche liés aux médicaments, impuretés, colorants fluorescents et synthèses sur mesure) sont fournis exclusivement pour la recherche en laboratoire, l’analyse et le développement. Ils ne sont pas destinés à un usage humain ou vétérinaire. Les composés liés aux médicaments sont des matériaux de recherche, et non des API commerciaux. Certaines molécules pouvant être couvertes par des brevets dans certains pays, leur fourniture dépend du statut brevet et réglementaire du pays du client.

3. Informations Produits et Caractérisation
Les formules, masses molaires, numéros CAS et structures sont fournis à titre de référence scientifique. Sauf mention explicite dans une proposition écrite, les impuretés ne sont pas des matériaux de référence certifiés (CRM). Les spécifications définitives sont précisées dans la proposition écrite et le Certificat d’Analyse du lot.

4. Devis et Conditions Commerciales
Ce site ne propose ni panier d’achat ni paiement en ligne. Les prix, quantités, analyses incluses et délais sont confirmés uniquement par devis écrit officiel via enquiries@chembrospharma.com.

5. Propriété Intellectuelle et Confidentialité
Les marques, logos et contenus de Chembros Pharma demeurent sa propriété exclusive. Les structures et informations techniques soumises par les clients restent la propriété confidentielle du client.

6. Droit Applicable
Les présentes conditions sont régies par le droit indien applicable. Contact : enquiries@chembrospharma.com.`,
      zh: `1. 网站使用规范
访问或使用 www.chembrospharma.com 即表示您同意遵守本条款与条件。请勿对本网站实施未经授权的自动化爬取、恶意访问探测或上传非法文件。

2. 仅限科研、分析与开发用途声明
本网站展示的所有化学产品（包括药物研发对照化合物、杂质样本、荧光染料及定制合成化合物）均严格仅供实验室科研、分析测试及药物早期开发使用，严禁用于人体临床医疗、诊断或兽用。药物相关研究化合物属于科研物料，并非商业化原料药（API）。部分化合物在特定国家或地区可能仍处于专利保护期内，产品供应需符合客户所在国家/地区的专利与监管合规要求。

3. 产品信息、技术规格与结构说明
本网站所列 CAS 号、分子式、分子量（按所示结构及相应抗衡离子计算的平均值）、化学分类及分子结构图均仅供科研参考。除非书面报价方案另有明确说明，所供杂质样本仅供分析与研发使用，非经过法定认证申报的有证标准物质（CRM）。最终批产品的具体交付指标与分析数据包以书面项目方案及随货分析证书（CoA）为准。

4. 报价与商务条款
本网站不设在线购物车或电子支付功能。正式价格、交付克重、分析检测范围及交货周期均以 Chembros Pharma 通过 enquiries@chembrospharma.com 出具的书面报价单为准。

5. 保密与知识产权
Chembros Pharma 的商标标识、网页图文及专有文档归 Chembros Pharma 所有；客户通过询盘表单提交的所有结构式、路线规范与附件均为客户的保密资产。

6. 适用法律与联系方式
本条款适用印度相关现行法律。如有条款或合规疑问，请联系 enquiries@chembrospharma.com。`
    }
  }
});
