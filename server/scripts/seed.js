import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';
import WebsiteContent from '../models/WebsiteContent.js';
import { getDefaultWebsiteContent } from '../services/defaultContentService.js';
import { generateStructureSvgFile } from '../utils/chemicalStructureSvg.js';
import { createProductDocumentPdf } from '../utils/pdfGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsSeedDir = path.resolve(__dirname, '..', 'uploads', 'seed');

const CATEGORIES_SEED = [
  {
    slug: 'impurity-standards',
    displayOrder: 1,
    translations: {
      en: {
        name: 'Impurity Reference Standards',
        description: 'Well-characterized API process impurities, by-products, and forced-degradation reference compounds.'
      },
      fr: {
        name: "Étalons de Référence d'Impuretés",
        description: 'Impuretés de procédé API caractérisées, sous-produits et composés de dégradation forcée.'
      },
      zh: {
        name: '杂质对照品',
        description: '经过全面表征的原料药工艺杂质、副产物及强制降解对照化合物。'
      }
    }
  },
  {
    slug: 'nitrosamine-impurities',
    displayOrder: 2,
    translations: {
      en: {
        name: 'Nitrosamine Impurities',
        description: 'N-nitroso small-molecule and NDSRI drug-substance related impurity standards for trace LC-MS analysis.'
      },
      fr: {
        name: 'Impuretés Nitrosamines',
        description: 'Étalons N-nitroso et impuretés NDSRI dédiés au dosage de traces par LC-MS.'
      },
      zh: {
        name: '亚硝胺杂质标准品',
        description: '用于痕量 LC-MS 检测的 N-亚硝胺及药物结构相关亚硝胺（NDSRI）杂质标准品。'
      }
    }
  },
  {
    slug: 'metabolite-standards',
    displayOrder: 3,
    translations: {
      en: {
        name: 'Drug Metabolite Standards',
        description: 'Phase I and Phase II synthetic human metabolites for DMPK, biotransformation, and bioanalytical assays.'
      },
      fr: {
        name: 'Étalons de Métabolites',
        description: 'Métabolites humains synthétiques de Phase I et II pour études DMPK et dosages bioanalytiques.'
      },
      zh: {
        name: '药物代谢产物对照品',
        description: '用于药代动力学（DMPK）、生物转化及生物分析测定的 I 相和 II 相合成代谢物标准品。'
      }
    }
  },
  {
    slug: 'isotope-labeled-standards',
    displayOrder: 4,
    translations: {
      en: {
        name: 'Stable Isotope Labeled Standards',
        description: 'Deuterium-labeled (D3–D8) internal reference standards designed for quantitative LC-MS/MS workflows.'
      },
      fr: {
        name: 'Étalons Marqués aux Isotopes Stables',
        description: 'Étalons internes deutérés (D3–D8) conçus pour la quantification par LC-MS/MS.'
      },
      zh: {
        name: '稳定同位素标记内标',
        description: '专为 LC-MS/MS 定量分析工作流程开发的氘代（D3–D8）稳定同位素内标物。'
      }
    }
  },
  {
    slug: 'api-intermediates',
    displayOrder: 5,
    translations: {
      en: {
        name: 'API Intermediates & Building Blocks',
        description: 'Specialty heterocyclic scaffolds, chiral building blocks, and boronic acid derivatives for discovery.'
      },
      fr: {
        name: 'Intermédiaires API & Blocs de Construction',
        description: 'Squelettes hétérocycliques spécialisés, blocs chiraux et dérivés boroniques pour la R&D.'
      },
      zh: {
        name: '原料药中间体与分子砌块',
        description: '用于药物发现与工艺研究的特种杂环骨架、手性砌块及硼酸类衍生物。'
      }
    }
  }
];

const PRODUCTS_SEED = [
  {
    sku: 'CB-NIT-1001',
    slug: 'nitroso-sitagliptin-nttp-impurity',
    categorySlug: 'nitrosamine-impurities',
    shapeKey: 'nitrosamine-sitagliptin',
    casNumber: '2892260-38-5',
    molecularFormula: 'C16H14F6N6O2',
    molecularWeight: '436.32 g/mol',
    purity: '>= 98.5% (HPLC)',
    appearance: 'Pale yellow crystalline powder',
    storageCondition: '-20°C, Amber Vial, Inert Atmosphere',
    packSizes: ['10 mg', '25 mg', '50 mg'],
    quantity: 18,
    minStockLevel: 5,
    status: 'active',
    isFeatured: true,
    translations: {
      en: {
        name: '7-Nitroso-3-(trifluoromethyl)-5,6,7,8-tetrahydro-[1,2,4]triazolo[4,3-a]pyrazine (NTTP)',
        shortDescription: 'Nitroso-sitagliptin NDSRI reference standard characterized by 1H-NMR, 19F-NMR, HRMS, and HPLC.',
        description:
          'High-purity N-nitroso sitagliptin impurity standard (NTTP) synthesized for trace-level LC-MS/MS method development, limit testing, and stability monitoring in pharmaceutical formulations.',
        specifications: [
          { label: 'Isotopic Purity / Assay', value: '>= 98.5% by HPLC-PDA' },
          { label: 'Residual Solvents', value: '< 0.5% (GC-HS / NMR)' },
          { label: 'Water Content (KF)', value: '< 1.0%' },
          { label: 'Documentation Included', value: 'CoA, 1H-NMR, HRMS, HPLC' }
        ]
      },
      fr: {
        name: '7-Nitroso-3-(trifluorométhyl)-5,6,7,8-tétrahydro-[1,2,4]triazolo[4,3-a]pyrazine (NTTP)',
        shortDescription: 'Étalon NDSRI nitroso-sitagliptine caractérisé par RMN 1H/19F, HRMS et HPLC.',
        description:
          "Étalon d'impureté N-nitroso sitagliptine de haute pureté (NTTP) destiné au développement de méthodes LC-MS/MS et au contrôle des traces dans les formulations pharmaceutiques.",
        specifications: [
          { label: 'Pureté Analytique', value: '>= 98,5 % par HPLC-PDA' },
          { label: 'Solvants Résiduels', value: '< 0,5 % (GC-HS / RMN)' },
          { label: 'Teneur en Eau (KF)', value: '< 1,0 %' },
          { label: 'Documentation Fournie', value: 'CoA, RMN 1H, HRMS, HPLC' }
        ]
      },
      zh: {
        name: '7-亚硝基-3-(三氟甲基)-5,6,7,8-四氢-[1,2,4]三唑并[4,3-a]吡嗪 (NTTP)',
        shortDescription: '亚硝基西格列汀（NTTP）NDSRI 对照品，经 1H-NMR、19F-NMR、HRMS 及 HPLC 全面确证。',
        description:
          '高纯度 N-亚硝基西格列汀杂质对照品（NTTP），专为药物制剂中痕量亚硝胺 LC-MS/MS 检测方法开发、限度验证及稳定性研究制备。',
        specifications: [
          { label: '色谱纯度', value: '>= 98.5% (HPLC-PDA)' },
          { label: '残留溶剂', value: '< 0.5% (GC-HS / NMR)' },
          { label: '水分含量 (KF)', value: '< 1.0%' },
          { label: '随附文件', value: 'CoA、1H-NMR、HRMS、HPLC 谱图' }
        ]
      }
    }
  },
  {
    sku: 'CB-NIT-1002',
    slug: 'n-nitrosodimethylamine-ndma-reference',
    categorySlug: 'nitrosamine-impurities',
    shapeKey: 'ndma-standard',
    casNumber: '62-75-9',
    molecularFormula: 'C2H6N2O',
    molecularWeight: '74.08 g/mol',
    purity: '>= 99.0% (GC)',
    appearance: 'Clear pale yellow liquid',
    storageCondition: '2-8°C, Protect from light',
    packSizes: ['50 mg', '100 mg', '250 mg'],
    quantity: 24,
    minStockLevel: 8,
    status: 'active',
    isFeatured: true,
    translations: {
      en: {
        name: 'N-Nitrosodimethylamine (NDMA) Reference Standard',
        shortDescription: 'High-purity volatile nitrosamine reference material for GC-MS/MS and LC-MS/MS quantification.',
        description:
          'Analytical grade N-Nitrosodimethylamine reference standard verified by GC-FID, mass spectrometry, and 1H-NMR for trace nitrosamine screening across active pharmaceutical ingredients.',
        specifications: [
          { label: 'Purity (GC)', value: '>= 99.0%' },
          { label: 'Identity', value: '1H-NMR & EI-MS Confirmed' },
          { label: 'Packaging', value: 'Flame-sealed amber ampoule / screw vial' }
        ]
      },
      fr: {
        name: 'Étalon de Référence N-Nitrosodiméthylamine (NDMA)',
        shortDescription: 'Étalon de nitrosamine volatile de haute pureté pour quantification par GC-MS/MS et LC-MS/MS.',
        description:
          'Étalon analytique de N-Nitrosodiméthylamine vérifié par GC-FID, spectrométrie de masse et RMN 1H pour le criblage des impuretés nitrosamines dans les principes actifs.',
        specifications: [
          { label: 'Pureté (GC)', value: '>= 99,0 %' },
          { label: 'Identité', value: 'Confirmée par RMN 1H et EI-MS' },
          { label: 'Conditionnement', value: 'Ampoule ambrée scellée' }
        ]
      },
      zh: {
        name: 'N-亚硝基二甲胺 (NDMA) 对照品',
        shortDescription: '高纯度挥发性亚硝胺对照品，适用于 GC-MS/MS 与 LC-MS/MS 定量检测。',
        description:
          '分析级 N-亚硝基二甲胺标准物质，经 GC-FID、质谱与 1H-NMR 验证，广泛用于原料药及制剂痕量亚硝胺筛查分析。',
        specifications: [
          { label: '气相纯度 (GC)', value: '>= 99.0%' },
          { label: '结构确证', value: '1H-NMR 与 EI-MS 确认' },
          { label: '包装形式', value: '棕色避光安瓿瓶 / 密封样品瓶' }
        ]
      }
    }
  },
  {
    sku: 'CB-IMP-2001',
    slug: 'atorvastatin-lactone-impurity',
    categorySlug: 'impurity-standards',
    shapeKey: 'atorvastatin-lactone',
    casNumber: '125995-03-1',
    molecularFormula: 'C33H33FN2O4',
    molecularWeight: '540.63 g/mol',
    purity: '>= 98.0% (HPLC)',
    appearance: 'White to off-white powder',
    storageCondition: '2-8°C, Dry and dark',
    packSizes: ['10 mg', '25 mg', '50 mg', '100 mg'],
    quantity: 14,
    minStockLevel: 5,
    status: 'active',
    isFeatured: true,
    translations: {
      en: {
        name: 'Atorvastatin Lactone Impurity (EP Impurity H)',
        shortDescription: 'Dehydrated cyclic lactone degradant standard for atorvastatin calcium analytical method validation.',
        description:
          'Atorvastatin lactone (EP Impurity H / USP Related Compound H) is a principal acid-catalyzed cyclization impurity evaluated during forced degradation and shelf-life stability testing.',
        specifications: [
          { label: 'Chromatographic Purity', value: '>= 98.0% (HPLC)' },
          { label: 'Specific Optical Rotation', value: 'Reported on CoA' },
          { label: 'Loss on Drying', value: '<= 0.8%' }
        ]
      },
      fr: {
        name: "Impureté Lactone d'Atorvastatine (Impureté EP H)",
        shortDescription: 'Étalon de produit de dégradation lactonique cyclique pour validation analytique.',
        description:
          "La lactone d'atorvastatine (Impureté EP H) est une impureté majeure issue de la cyclisation acide, essentielle pour les études de dégradation forcée et de stabilité.",
        specifications: [
          { label: 'Pureté Chromatographique', value: '>= 98,0 % (HPLC)' },
          { label: 'Pouvoir Rotatoire', value: 'Indiqué sur le CoA' },
          { label: 'Perte à la Dessiccation', value: '<= 0,8 %' }
        ]
      },
      zh: {
        name: '阿托伐他汀内酯杂质 (EP 杂质 H)',
        shortDescription: '阿托伐他汀钙酸催化成环降解杂质对照品，用于分析方法学验证。',
        description:
          '阿托伐他汀内酯（EP Impurity H / USP Related Compound H）是强降解试验及货架期稳定性研究中的关键降解杂质对照品。',
        specifications: [
          { label: '色谱纯度', value: '>= 98.0% (HPLC)' },
          { label: '比旋度', value: '详见批分析证书 CoA' },
          { label: '干燥失重', value: '<= 0.8%' }
        ]
      }
    }
  },
  {
    sku: 'CB-IMP-2002',
    slug: 'losartan-dimer-process-impurity',
    categorySlug: 'impurity-standards',
    shapeKey: 'losartan-dimer',
    casNumber: '230971-72-9',
    molecularFormula: 'C44H44Cl2N12O',
    molecularWeight: '827.81 g/mol',
    purity: '>= 97.5% (HPLC)',
    appearance: 'Off-white solid',
    storageCondition: '-20°C, Desiccated',
    packSizes: ['10 mg', '25 mg'],
    quantity: 4,
    minStockLevel: 5,
    status: 'active',
    isFeatured: true,
    translations: {
      en: {
        name: 'Losartan Dimeric Impurity (Process By-Product)',
        shortDescription: 'Synthesized dimeric coupling impurity standard for sartan-class API impurity profiling.',
        description:
          'Carefully isolated and characterized dimeric process impurity standard supporting compendial method suitability, peak identification, and impurity mass balance studies.',
        specifications: [
          { label: 'Purity (HPLC)', value: '>= 97.5%' },
          { label: 'HRMS Confirmation', value: 'Within 5 ppm theoretical mass' },
          { label: 'Storage', value: '-20°C desiccated' }
        ]
      },
      fr: {
        name: 'Impureté Dimérique de Losartan (Sous-Produit de Procédé)',
        shortDescription: 'Étalon de dimère de couplage synthétisé pour le profilage des impuretés des sartans.',
        description:
          "Étalon d'impureté dimérique isolé et caractérisé pour les tests d'adéquation analytique et l'identification des pics dans la famille des sartans.",
        specifications: [
          { label: 'Pureté (HPLC)', value: '>= 97,5 %' },
          { label: 'Confirmation HRMS', value: '< 5 ppm de la masse théorique' },
          { label: 'Stockage', value: '-20°C sous dessiccation' }
        ]
      },
      zh: {
        name: '氯沙坦二聚体工艺杂质对照品',
        shortDescription: '沙坦类原料药偶联工艺副产物二聚体杂质对照品，用于杂质谱研究。',
        description:
          '经精密分离纯化与结构确证的氯沙坦二聚体工艺杂质，适用于药典方法系统适用性试验、色谱峰定位及质量平衡评估。',
        specifications: [
          { label: '液相纯度 (HPLC)', value: '>= 97.5%' },
          { label: '高分辨质谱偏差', value: '< 5 ppm' },
          { label: '储存条件', value: '-20°C 干燥避光' }
        ]
      }
    }
  },
  {
    sku: 'CB-IMP-2003',
    slug: 'metformin-cyanoguanidine-impurity-a',
    categorySlug: 'impurity-standards',
    shapeKey: 'metformin-ep-a',
    casNumber: '461-58-5',
    molecularFormula: 'C2H4N4',
    molecularWeight: '84.08 g/mol',
    purity: '>= 99.2% (HPLC)',
    appearance: 'White crystalline solid',
    storageCondition: '15-25°C, Tightly closed container',
    packSizes: ['25 mg', '50 mg', '100 mg', '500 mg'],
    quantity: 32,
    minStockLevel: 10,
    status: 'active',
    isFeatured: false,
    translations: {
      en: {
        name: '1-Cyanoguanidine (Metformin EP Impurity A)',
        shortDescription: 'Primary precursor impurity standard for metformin hydrochloride routine quality control.',
        description:
          'High-purity 1-cyanoguanidine reference standard supporting pharmacopeial assay, system suitability, and residual raw material quantitation in metformin drug substances.',
        specifications: [
          { label: 'Purity (HPLC)', value: '>= 99.2%' },
          { label: 'Melting Range', value: '208-211°C' },
          { label: 'Water (KF)', value: '< 0.3%' }
        ]
      },
      fr: {
        name: '1-Cyanoguanidine (Impureté EP A de Metformine)',
        shortDescription: 'Étalon de précurseur principal pour le contrôle qualité du chlorhydrate de metformine.',
        description:
          'Étalon de référence 1-cyanoguanidine de haute pureté utilisé pour les dosages de pharmacopée et le contrôle des matières résiduelles.',
        specifications: [
          { label: 'Pureté (HPLC)', value: '>= 99,2 %' },
          { label: 'Point de Fusion', value: '208-211°C' },
          { label: 'Teneur en Eau (KF)', value: '< 0,3 %' }
        ]
      },
      zh: {
        name: '双氰胺 / 1-氰基胍 (二甲双胍 EP 杂质 A)',
        shortDescription: '盐酸二甲双胍常规质量控制专用起始物料及杂质 A 对照品。',
        description:
          '高纯度 1-氰基胍标准品，用于盐酸二甲双胍原料药的药典检测、系统适用性测试及起始原料残留定量分析。',
        specifications: [
          { label: '色谱纯度 (HPLC)', value: '>= 99.2%' },
          { label: '熔程', value: '208-211°C' },
          { label: '水分 (KF)', value: '< 0.3%' }
        ]
      }
    }
  },
  {
    sku: 'CB-MET-3001',
    slug: 'o-desmethyl-apixaban-metabolite',
    categorySlug: 'metabolite-standards',
    shapeKey: 'apixaban-metabolite',
    casNumber: '1267205-23-7',
    molecularFormula: 'C24H23N5O4',
    molecularWeight: '445.47 g/mol',
    purity: '>= 98.0% (HPLC)',
    appearance: 'White solid',
    storageCondition: '-20°C, Amber Vial',
    packSizes: ['5 mg', '10 mg', '25 mg'],
    quantity: 11,
    minStockLevel: 4,
    status: 'active',
    isFeatured: false,
    translations: {
      en: {
        name: 'O-Desmethyl Apixaban (M2 Phase I Metabolite)',
        shortDescription: 'Primary oxidative O-demethylated human metabolite standard for DMPK and LC-MS assays.',
        description:
          'Chemically synthesized O-Desmethyl Apixaban metabolite characterized by 1H/13C NMR and LC-HRMS to enable bioanalytical method validation and clinical metabolite profiling.',
        specifications: [
          { label: 'Purity (HPLC-UV)', value: '>= 98.0%' },
          { label: 'Confirmation', value: '1H-NMR, 13C-NMR, HRMS' },
          { label: 'Solubility', value: 'DMSO, Methanol' }
        ]
      },
      fr: {
        name: 'O-Desméthyl Apixaban (Métabolite M2 de Phase I)',
        shortDescription: 'Métabolite oxydatif humain O-déméthylé pour dosages DMPK et LC-MS.',
        description:
          'Métabolite O-Desméthyl Apixaban synthétisé par voie chimique et caractérisé par RMN 1H/13C et LC-HRMS pour la validation bioanalytique.',
        specifications: [
          { label: 'Pureté (HPLC-UV)', value: '>= 98,0 %' },
          { label: 'Confirmation', value: 'RMN 1H, RMN 13C, HRMS' },
          { label: 'Solubilité', value: 'DMSO, Méthanol' }
        ]
      },
      zh: {
        name: 'O-去甲基阿哌沙班 (I 相代谢产物 M2)',
        shortDescription: '阿哌沙班主要氧化去甲基人体代谢产物对照品，用于 DMPK 与生物分析。',
        description:
          '化学合成的 O-去甲基阿哌沙班代谢物标准品，经 1H/13C NMR 及 LC-HRMS 验证，用于生物样本分析方法验证与代谢物鉴定。',
        specifications: [
          { label: '液相纯度 (HPLC-UV)', value: '>= 98.0%' },
          { label: '结构验证', value: '1H-NMR, 13C-NMR, HRMS' },
          { label: '溶解性', value: 'DMSO、甲醇' }
        ]
      }
    }
  },
  {
    sku: 'CB-MET-3002',
    slug: '4-hydroxy-diclofenac-metabolite',
    categorySlug: 'metabolite-standards',
    shapeKey: 'losartan-dimer',
    casNumber: '64118-84-9',
    molecularFormula: 'C14H11Cl2NO3',
    molecularWeight: '312.15 g/mol',
    purity: '>= 98.5% (HPLC)',
    appearance: 'Off-white crystalline solid',
    storageCondition: '2-8°C, Protect from light',
    packSizes: ['10 mg', '25 mg', '50 mg'],
    quantity: 0,
    minStockLevel: 5,
    status: 'active',
    isFeatured: false,
    translations: {
      en: {
        name: "4'-Hydroxy Diclofenac (CYP2C9 Probe Metabolite)",
        shortDescription: 'Major CYP2C9 hydroxylated metabolite standard for hepatic enzyme inhibition and DMPK studies.',
        description:
          "Analytical reference standard for 4'-Hydroxy Diclofenac used globally in cytochrome P450 (CYP2C9) activity assays, drug-drug interaction screens, and metabolite quantitation.",
        specifications: [
          { label: 'Purity (HPLC)', value: '>= 98.5%' },
          { label: 'Residual Water', value: '< 0.5%' },
          { label: 'Shipping', value: 'Ambient or cold pack' }
        ]
      },
      fr: {
        name: "4'-Hydroxy Diclofénac (Métabolite Sonde CYP2C9)",
        shortDescription: "Métabolite hydroxylé majeur du CYP2C9 pour essais d'inhibition enzymatique et DMPK.",
        description:
          "Étalon de référence de 4'-Hydroxy Diclofénac utilisé pour les tests d'activité du cytochrome P450 (CYP2C9) et les criblages d'interactions médicamenteuses.",
        specifications: [
          { label: 'Pureté (HPLC)', value: '>= 98,5 %' },
          { label: 'Eau Résiduelle', value: '< 0,5 %' },
          { label: 'Expédition', value: 'Température ambiante ou réfrigérée' }
        ]
      },
      zh: {
        name: "4'-羟基双氯芬酸 (CYP2C9 探针代谢产物)",
        shortDescription: 'CYP2C9 介导的主要羟基化代谢物对照品，适用于酶抑制与药物相互作用研究。',
        description:
          "4'-羟基双氯芬酸分析对照品，广泛用于细胞色素 P450 (CYP2C9) 酶活性测定、药物-药物相互作用（DDI）筛选及代谢产物定量。",
        specifications: [
          { label: '液相纯度 (HPLC)', value: '>= 98.5%' },
          { label: '水分残留', value: '< 0.5%' },
          { label: '运输条件', value: '常温或冰袋冷链运输' }
        ]
      }
    }
  },
  {
    sku: 'CB-ISO-4001',
    slug: 'acetaminophen-d4-internal-standard',
    categorySlug: 'isotope-labeled-standards',
    shapeKey: 'deuterated-internal',
    casNumber: '64315-36-2',
    molecularFormula: 'C8H5D4NO2',
    molecularWeight: '155.19 g/mol',
    purity: '>= 99.0% (Chemical) / >= 99.0 atom % D',
    appearance: 'White solid',
    storageCondition: '2-8°C, Dry storage',
    packSizes: ['10 mg', '25 mg', '50 mg'],
    quantity: 19,
    minStockLevel: 6,
    status: 'active',
    isFeatured: false,
    translations: {
      en: {
        name: 'Acetaminophen-d4 (Ring-d4 Internal Standard)',
        shortDescription: 'Deuterated stable-isotope labeled internal standard with high isotopic enrichment (>= 99 atom % D).',
        description:
          'Isotopically enriched Acetaminophen-d4 providing a +4 Da mass shift for interference-free LC-MS/MS internal calibration in pharmacokinetic and clinical research.',
        specifications: [
          { label: 'Chemical Purity', value: '>= 99.0% (HPLC)' },
          { label: 'Isotopic Enrichment', value: '>= 99.0 atom % D (1H-NMR & MS)' },
          { label: 'Unlabeled D0', value: '< 0.2%' }
        ]
      },
      fr: {
        name: 'Acétaminophène-d4 (Étalon Interne Deutéré)',
        shortDescription: 'Étalon interne deutéré à enrichissement isotopique élevé (>= 99 % atome D).',
        description:
          'Acétaminophène-d4 enrichi isotopiquement offrant un décalage de masse de +4 Da pour la calibration interne par LC-MS/MS sans interférence.',
        specifications: [
          { label: 'Pureté Chimique', value: '>= 99,0 % (HPLC)' },
          { label: 'Enrichissement Isotopique', value: '>= 99,0 % atome D' },
          { label: 'Fraction Non Marquée D0', value: '< 0,2 %' }
        ]
      },
      zh: {
        name: '对乙酰氨基酚-d4 (苯环氘代内标)',
        shortDescription: '高同位素丰度（>= 99 atom % D）氘代稳定同位素标记内标物。',
        description:
          '同位素富集型对乙酰氨基酚-d4 提供 +4 Da 质量偏移，确保药代动力学与临床分析中 LC-MS/MS 内标定量的高准确度。',
        specifications: [
          { label: '化学纯度', value: '>= 99.0% (HPLC)' },
          { label: '同位素丰度', value: '>= 99.0 atom % D' },
          { label: '未标记残留 D0', value: '< 0.2%' }
        ]
      }
    }
  },
  {
    sku: 'CB-ISO-4002',
    slug: 'metformin-d6-hydrochloride-standard',
    categorySlug: 'isotope-labeled-standards',
    shapeKey: 'metformin-ep-a',
    casNumber: '1185166-01-1',
    molecularFormula: 'C4H6D6ClN5',
    molecularWeight: '171.66 g/mol',
    purity: '>= 98.5% (Chemical) / >= 99.2 atom % D',
    appearance: 'White crystalline powder',
    storageCondition: '2-8°C, Hygroscopic - keep sealed',
    packSizes: ['10 mg', '25 mg', '50 mg'],
    quantity: 3,
    minStockLevel: 5,
    status: 'active',
    isFeatured: false,
    translations: {
      en: {
        name: 'Metformin-d6 Hydrochloride (Dimethyl-d6)',
        shortDescription: 'Hexadeuterated metformin hydrochloride internal standard for bioequivalence and PK assays.',
        description:
          'Stable-isotope labeled Metformin-d6 HCl synthesized with zero isotopic scrambling for high-throughput LC-MS/MS quantitation in plasma and urine matrices.',
        specifications: [
          { label: 'Chemical Purity', value: '>= 98.5%' },
          { label: 'Isotopic Purity', value: '>= 99.2 atom % D' },
          { label: 'Salt Form', value: 'Monohydrochloride' }
        ]
      },
      fr: {
        name: 'Chlorhydrate de Metformine-d6 (Diméthyl-d6)',
        shortDescription: 'Étalon interne hexadeutéré pour études de bioéquivalence et pharmacocinétique.',
        description:
          'Chlorhydrate de Metformine-d6 marqué aux isotopes stables pour la quantification LC-MS/MS à haut débit dans les matrices biologiques.',
        specifications: [
          { label: 'Pureté Chimique', value: '>= 98,5 %' },
          { label: 'Pureté Isotopique', value: '>= 99,2 % atome D' },
          { label: 'Forme Saline', value: 'Monochlorhydrate' }
        ]
      },
      zh: {
        name: '盐酸二甲双胍-d6 (六氘代内标)',
        shortDescription: '生物等效性试验与药代动力学分析用六氘代盐酸二甲双胍内标。',
        description:
          '稳定同位素标记的盐酸二甲双胍-d6，同位素纯度高、无氢氘交换，适用于血浆与尿液基质的高通量 LC-MS/MS 定量分析。',
        specifications: [
          { label: '化学纯度', value: '>= 98.5%' },
          { label: '同位素丰度', value: '>= 99.2 atom % D' },
          { label: '盐型', value: '单盐酸盐' }
        ]
      }
    }
  },
  {
    sku: 'CB-INT-5001',
    slug: '2-bromo-5-trifluoromethylpyridine-4-boronic-acid',
    categorySlug: 'api-intermediates',
    shapeKey: 'building-block-pyridine',
    casNumber: '1217501-42-2',
    molecularFormula: 'C6H4BBrF3NO2',
    molecularWeight: '269.81 g/mol',
    purity: '>= 97.0% (HPLC / NMR)',
    appearance: 'Off-white to beige solid',
    storageCondition: '2-8°C, Argon flushed',
    packSizes: ['1 g', '5 g', '25 g', '100 g'],
    quantity: 16,
    minStockLevel: 5,
    status: 'active',
    isFeatured: false,
    translations: {
      en: {
        name: '2-Bromo-5-(trifluoromethyl)pyridin-4-ylboronic Acid',
        shortDescription: 'Orthogonal Suzuki-Miyaura cross-coupling pyridine building block for medicinal chemistry libraries.',
        description:
          'Versatile bifunctional fluorinated pyridine boronic acid intermediate permitting selective sequential palladium-catalyzed cross-coupling reactions in hit-to-lead discovery.',
        specifications: [
          { label: 'Purity', value: '>= 97.0% (1H-NMR & HPLC)' },
          { label: 'Boronic Anhydride', value: 'Controlled / quantified by NMR' },
          { label: 'Available Scale', value: '1 g to 500 g custom synthesis' }
        ]
      },
      fr: {
        name: 'Acide 2-Bromo-5-(trifluorométhyl)pyridin-4-ylboronique',
        shortDescription: 'Bloc pyridine bifonctionnel pour réactions de couplage croisé Suzuki-Miyaura sélectives.',
        description:
          'Intermédiaire acide boronique pyridinique fluoré permettant des réactions de couplage catalysées au palladium séquentielles en chimie médicinale.',
        specifications: [
          { label: 'Pureté', value: '>= 97,0 % (RMN 1H & HPLC)' },
          { label: 'Anhydride Boronique', value: 'Quantifié par RMN' },
          { label: 'Échelle Disponible', value: '1 g à 500 g sur demande' }
        ]
      },
      zh: {
        name: '2-溴-5-(三氟甲基)吡啶-4-硼酸',
        shortDescription: '适用于药物化学库构建的邻位选择性 Suzuki-Miyaura 偶联含氟吡啶砌块。',
        description:
          '高附加值双官能团含氟吡啶硼酸中间体，可在先导化合物发现中实现钯催化的正交连续偶联反应。',
        specifications: [
          { label: '纯度', value: '>= 97.0% (1H-NMR & HPLC)' },
          { label: '硼酸酐控制', value: '经核磁定量控制' },
          { label: '供应规模', value: '可提供 1 g 至 500 g 定制放大' }
        ]
      }
    }
  }
];

const runSeed = async () => {
  await connectDB();

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@chembroslifesciences.com').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeNow!2026';
  const adminName = process.env.SEED_ADMIN_NAME || 'System Administrator';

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

  let content = await WebsiteContent.findOne({ key: 'primary' });
  if (!content) {
    content = await WebsiteContent.create(getDefaultWebsiteContent());
    console.log('Seeded primary website content & configuration.');
  } else {
    console.log('Website content document already exists.');
  }

  const categoryMap = new Map();
  for (const catData of CATEGORIES_SEED) {
    let cat = await Category.findOne({ slug: catData.slug });
    if (!cat) {
      cat = await Category.create(catData);
      console.log(`Seeded category: ${cat.translations.en.name}`);
    }
    categoryMap.set(catData.slug, cat);
  }

  const structuresDir = path.join(uploadsSeedDir, 'structures');
  const docsDir = path.join(uploadsSeedDir, 'documents');

  for (const prodData of PRODUCTS_SEED) {
    const existing = await Product.findOne({ sku: prodData.sku });
    if (existing) {
      continue;
    }

    const category = categoryMap.get(prodData.categorySlug);
    const svgFileName = `${prodData.slug}.svg`;
    generateStructureSvgFile({
      dirPath: structuresDir,
      filename: svgFileName,
      shapeKey: prodData.shapeKey,
      formula: prodData.molecularFormula,
      mw: prodData.molecularWeight
    });

    const tdsName = `${prodData.sku}-TDS.pdf`;
    const sdsName = `${prodData.sku}-SDS.pdf`;
    await createProductDocumentPdf({
      filePath: path.join(docsDir, tdsName),
      docType: 'TDS',
      product: prodData
    });
    await createProductDocumentPdf({
      filePath: path.join(docsDir, sdsName),
      docType: 'SDS',
      product: prodData
    });

    const product = await Product.create({
      sku: prodData.sku,
      slug: prodData.slug,
      category: category._id,
      translations: prodData.translations,
      casNumber: prodData.casNumber,
      molecularFormula: prodData.molecularFormula,
      molecularWeight: prodData.molecularWeight,
      purity: prodData.purity,
      appearance: prodData.appearance,
      storageCondition: prodData.storageCondition,
      packSizes: prodData.packSizes,
      images: [
        {
          url: `/uploads/seed/structures/${svgFileName}`,
          publicId: '',
          alt: prodData.translations.en.name
        }
      ],
      quantity: prodData.quantity,
      minStockLevel: prodData.minStockLevel,
      technicalDataSheet: {
        url: `/uploads/seed/documents/${tdsName}`,
        publicId: '',
        filename: tdsName
      },
      safetyDataSheet: {
        url: `/uploads/seed/documents/${sdsName}`,
        publicId: '',
        filename: sdsName
      },
      status: prodData.status,
      isFeatured: prodData.isFeatured,
      createdBy: admin._id,
      updatedBy: admin._id
    });

    await InventoryLog.create({
      product: product._id,
      sku: product.sku,
      productName: product.translations.en.name,
      actionType: 'initial',
      previousQuantity: 0,
      newQuantity: product.quantity,
      changeAmount: product.quantity,
      previousMinStock: 0,
      newMinStock: product.minStockLevel,
      stockStatusAfter: product.stockStatus,
      reason: 'Initial catalog seed',
      updatedBy: admin._id
    });

    console.log(`Seeded product: ${product.sku} (${product.stockStatus})`);
  }

  console.log('Database seed complete.');
  process.exit(0);
};

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
