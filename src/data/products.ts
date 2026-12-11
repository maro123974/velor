export type Lang = 'ar' | 'en';

export type CategoryId = 'all' | 'new' | 'classic' | 'wide-leg' | 'relaxed-fit' | 'oversized';

export type SizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export interface ProductColor {
  id: string;
  hex: string;
  label: Record<Lang, string>;
}

export interface Product {
  id: string;
  slug: string;
  name: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  description: Record<Lang, string>;
  fabricSpec: Record<Lang, string>;
  fitType: Record<Lang, string>;
  categories: Exclude<CategoryId, 'all'>[];
  priceEgp: number;
  priceUsd: number;
  rating: number;
  reviewCount: number;
  image: string;
  imagePosition?: string;
  isNew?: boolean;
  isSignature?: boolean;
  availableSizes: SizeCode[];
  colors: ProductColor[];
  weightGsm: number;
}

export const ALL_SIZES: SizeCode[] = ['XS', 'S', 'M', 'L', 'XL'];

export const HERO_IMAGE = '/assets/catalog/hero-limestone.webp';

export interface CollectionHeroConfig {
  image: string;
  kicker: Record<Lang, string>;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
}

export const DEFAULT_COLLECTION_HERO: CollectionHeroConfig = {
  image: HERO_IMAGE,
  kicker: {
    ar: 'فيلور 2026 · بناطيل فاخرة',
    en: 'VELOR 2026 · Coastal Pants',
  },
  title: {
    ar: 'المجموعة',
    en: 'The Collection',
  },
  subtitle: {
    ar: 'اكتشف بناطيل فاخرة بقصّات مريحة وتفاصيل نظيفة تدوم طويلاً',
    en: 'Explore timeless relaxed pants and clean silhouettes built for everyday comfort',
  },
};

export const PRODUCTS: Product[] = [
  {
    id: 'vlr-01',
    slug: 'classic-ivory-pleated-pants',
    name: {
      ar: 'بنطلون عاجي كلاسيك بكسرات',
      en: 'Classic Ivory Pleated Pants',
    },
    subtitle: {
      ar: 'قطن مصري · عاجي',
      en: 'Egyptian Cotton · Ivory',
    },
    description: {
      ar: 'خطوط نظيفة وقصّة واسعة بانسيابية هادئة تمنحك راحة طوال اليوم وإطلالة أنيقة تناسب الخروجات اليومية والمناسبات الكاجوال الراقية.',
      en: 'Clean architectural pleats and a relaxed barrel silhouette create an effortlessly refined drape for both polished daily wear and elevated evenings.',
    },
    fabricSpec: {
      ar: 'قطن مصري ممشّط 100% · 410 جرام',
      en: '100% Combed Egyptian Cotton · 410 GSM',
    },
    fitType: {
      ar: 'واسع من الأعلى · ضيق خفيف عند الكاحل',
      en: 'Relaxed high waist · Gentle ankle taper',
    },
    categories: ['new', 'classic', 'relaxed-fit'],
    priceEgp: 650,
    priceUsd: 13,
    rating: 4.5,
    reviewCount: 12,
    image: '/assets/catalog/ivory-pleated.webp',
    imagePosition: 'object-[50%_20%]',
    isNew: true,
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { id: 'ivory', hex: '#EDE8DF', label: { ar: 'عاجي دافئ', en: 'Warm Ivory' } },
      { id: 'stone', hex: '#CFC7BC', label: { ar: 'حجري ناعم', en: 'Soft Stone' } },
      { id: 'obsidian', hex: '#1F1F21', label: { ar: 'أسود داكن', en: 'Obsidian' } },
    ],
    weightGsm: 410,
  },
  {
    id: 'vlr-02',
    slug: 'obsidian-drape-pants',
    name: {
      ar: 'بنطلون أوبسيديان واسع القصّة',
      en: 'Obsidian Drape Pants',
    },
    subtitle: {
      ar: 'ميلتون فاخر · أسود مطفي',
      en: 'Heavy Fleece · Matte Black',
    },
    description: {
      ar: 'بنطلون أسود مطفي بخامة ثقيلة تحافظ على شكلها دون وبرة، مع خصر مطاطي مريح ورباط قطني مجدول وأساور كاحل ناعمة.',
      en: 'Sculpted relaxed-rise pants in matte heavyweight loopback fleece with braided tonal drawstrings, deep slash pockets, and ribbed ankle cuffs.',
    },
    fabricSpec: {
      ar: 'قطن فرينش تيري ثقيل · 440 جرام',
      en: 'Heavyweight French Terry · 440 GSM',
    },
    fitType: {
      ar: 'قصّة مريحة · أسورة كاحل محكمة',
      en: 'Relaxed-rise taper · Structured cuff',
    },
    categories: ['classic', 'relaxed-fit', 'oversized'],
    priceEgp: 650,
    priceUsd: 13,
    rating: 4.4,
    reviewCount: 13,
    image: '/assets/catalog/obsidian-drape.webp',
    imagePosition: 'object-[50%_18%]',
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { id: 'obsidian', hex: '#1B1B1D', label: { ar: 'أسود أوبسيديان', en: 'Obsidian Black' } },
      { id: 'charcoal', hex: '#3D3E42', label: { ar: 'رمادي فحمي', en: 'Charcoal' } },
    ],
    weightGsm: 440,
  },
  {
    id: 'vlr-03',
    slug: 'sahara-sand-relaxed-pants',
    name: {
      ar: 'بنطلون صحارى رملي واسع',
      en: 'Sahara Washed Sand Pants',
    },
    subtitle: {
      ar: 'كتان مغسول · رملي',
      en: 'Washed Linen · Oatmeal Sand',
    },
    description: {
      ar: 'مصمم لأجواء الصيف والساحل من كتان طبيعي مغسول بالإنزيمات لملمس فائق النعومة وتهوية عالية مع أرجل واسعة وحركة حرة.',
      en: 'Enzyme-washed natural linen tailored for warm coastal days. Generous wide-leg movement paired with a soft braided drawcord waist.',
    },
    fabricSpec: {
      ar: 'كتان طبيعي 85% + قطن 15% · 260 جرام',
      en: '85% Natural Linen, 15% Cotton · 260 GSM',
    },
    fitType: {
      ar: 'واسع بالكامل · خصر مطاطي برباط',
      en: 'Full wide-leg drape · Elastic drawcord',
    },
    categories: ['new', 'wide-leg', 'oversized'],
    priceEgp: 650,
    priceUsd: 13,
    rating: 4.2,
    reviewCount: 9,
    image: '/assets/catalog/sand-linen.webp',
    imagePosition: 'object-[50%_18%]',
    isNew: true,
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { id: 'sand', hex: '#D4C7B4', label: { ar: 'رملي طبيعي', en: 'Oatmeal Sand' } },
      { id: 'ivory', hex: '#EFECE6', label: { ar: 'أبيض كتان', en: 'Raw Linen' } },
      { id: 'espresso', hex: '#3A2E28', label: { ar: 'بني إسبريسو', en: 'Espresso' } },
    ],
    weightGsm: 260,
  },
  {
    id: 'vlr-04',
    slug: 'slate-architectural-relaxed-pants',
    name: {
      ar: 'بنطلون سليت ريلاكسد معماري',
      en: 'Slate Architectural Relaxed Pants',
    },
    subtitle: {
      ar: 'تويل قطني · أزرق رمادي',
      en: 'Matte Cotton Twill · Velor Slate',
    },
    description: {
      ar: 'مستوحى من درجة شعار VELOR المميزة، بجيوب جانبية مسطّحة مخفية وحزام كاحل قابل للتعديل يمنحك توازناً بين الراحة والبساطة.',
      en: 'Dyed in VELOR’s signature slate-blue tone. Flush minimalist side pockets and an adjustable ankle tab unite relaxed ease with quiet luxury.',
    },
    fabricSpec: {
      ar: 'تويل قطني مطفي معالج · 340 جرام',
      en: 'Brushed Matte Cotton Twill · 340 GSM',
    },
    fitType: {
      ar: 'ريلاكسد فيت عصري · كاحل قابل للتضييق',
      en: 'Relaxed balloon taper · Adjustable ankle tab',
    },
    categories: ['new', 'relaxed-fit'],
    priceEgp: 650,
    priceUsd: 13,
    rating: 3.5,
    reviewCount: 6,
    image: '/assets/catalog/slate-cargo.webp',
    imagePosition: 'object-[50%_18%]',
    isNew: true,
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { id: 'slate', hex: '#5E7482', label: { ar: 'سليت فيلور', en: 'Velor Slate' } },
      { id: 'obsidian', hex: '#1F1F21', label: { ar: 'أسود مطفي', en: 'Matte Black' } },
      { id: 'stone', hex: '#C6C0B6', label: { ar: 'رمادي حجري', en: 'Limestone' } },
    ],
    weightGsm: 340,
  },
  {
    id: 'vlr-05',
    slug: 'espresso-heavy-knit-pants',
    name: {
      ar: 'بنطلون إسبريسو أوفر سايز',
      en: 'Espresso Heavy Knit Pants',
    },
    subtitle: {
      ar: 'فرينش تيري · بني داكن',
      en: 'French Terry · Deep Espresso',
    },
    description: {
      ar: 'خامة ناعمة دافئة بدرجة الإسبريسو العميقة مع درزات أمامية طولية تبرز القصّة الواسعة وجيوب عميقة للاستخدام اليومي المريح.',
      en: 'Plush deep espresso knit finished with architectural front pintuck seams, generous patch pockets, and a softly gathered hem.',
    },
    fabricSpec: {
      ar: 'قطن عضوي 420 جرام · ملمس ناعم داخلي',
      en: '420 GSM Organic Cotton · Brushed interior',
    },
    fitType: {
      ar: 'أوفر سايز مريح · أسورة مرنة ناعمة',
      en: 'Oversized relaxed · Soft elastic cuff',
    },
    categories: ['oversized', 'classic', 'wide-leg'],
    priceEgp: 650,
    priceUsd: 13,
    rating: 4.0,
    reviewCount: 8,
    image: '/assets/catalog/espresso-knit.webp',
    imagePosition: 'object-[50%_16%]',
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { id: 'espresso', hex: '#2D241E', label: { ar: 'إسبريسو داكن', en: 'Deep Espresso' } },
      { id: 'sand', hex: '#D0C4B2', label: { ar: 'شوفان دافئ', en: 'Warm Oat' } },
    ],
    weightGsm: 420,
  },
  {
    id: 'vlr-06',
    slug: 'coastal-limestone-pants-edit',
    name: {
      ar: 'بنطلون الإصدار الساحلي الأبيض',
      en: 'Coastal Limestone White Pants',
    },
    subtitle: {
      ar: 'إصدار محدود · أبيض عاجي',
      en: 'Limited Edit · Chalk White',
    },
    description: {
      ar: 'قطعة الحملة الرئيسية من VELOR: بنطلون أبيض عاجي فاخر مبطّن جزئياً بكسرات أمامية مزدوجة وانسيابية منحوتة.',
      en: 'Our signature campaign piece: sculpted ivory heavyweight pants with double front pleats, opaque soft weave, and breezy tailored waist.',
    },
    fabricSpec: {
      ar: 'كتان بلجيكي مخلوط 310 جرام · غير شفاف',
      en: '310 GSM Belgian-Blend Linen · Opaque weave',
    },
    fitType: {
      ar: 'قصّة بالون مستقيمة · خصر كلاسيك',
      en: 'Sculpted wide taper · Tailored waistband',
    },
    categories: ['new', 'wide-leg', 'relaxed-fit', 'oversized'],
    priceEgp: 650,
    priceUsd: 13,
    rating: 4.5,
    reviewCount: 11,
    image: '/assets/catalog/hero-limestone.webp',
    imagePosition: 'object-[74%_24%]',
    isNew: true,
    isSignature: true,
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { id: 'chalk', hex: '#F3EFE8', label: { ar: 'أبيض جيري', en: 'Chalk White' } },
      { id: 'sand', hex: '#D9CEBD', label: { ar: 'رملي ساحلي', en: 'Coastal Sand' } },
    ],
    weightGsm: 310,
  },
];

export interface CategoryMeta {
  id: CategoryId;
  label: Record<Lang, string>;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'all', label: { ar: 'الكل', en: 'All' } },
  { id: 'new', label: { ar: 'وصل حديثاً', en: 'New In' } },
  { id: 'classic', label: { ar: 'كلاسيك', en: 'Classic' } },
  { id: 'wide-leg', label: { ar: 'وايد ليج', en: 'Wide Leg' } },
  { id: 'relaxed-fit', label: { ar: 'ريلاكسد فيت', en: 'Relaxed Fit' } },
  { id: 'oversized', label: { ar: 'أوفر سايز', en: 'Oversized' } },
];

export const EGYPT_CITIES: Record<Lang, string[]> = {
  ar: [
    'القاهرة',
    'الجيزة',
    'الإسكندرية',
    'القليوبية',
    'الدقهلية',
    'الشرقية',
    'الغربية',
    'المنوفية',
    'البحيرة',
    'كفر الشيخ',
    'دمياط',
    'بورسعيد',
    'الإسماعيلية',
    'السويس',
    'الفيوم',
    'بني سويف',
    'المنيا',
    'أسيوط',
    'سوهاج',
    'قنا',
    'الأقصر',
    'أسوان',
    'البحر الأحمر',
    'مطروح',
    'شمال سيناء',
    'جنوب سيناء',
    'الوادي الجديد',
  ],
  en: [
    'Cairo',
    'Giza',
    'Alexandria',
    'Qalyubia',
    'Dakahlia',
    'Sharqia',
    'Gharbia',
    'Monufia',
    'Beheira',
    'Kafr El Sheikh',
    'Damietta',
    'Port Said',
    'Ismailia',
    'Suez',
    'Fayoum',
    'Beni Suef',
    'Minya',
    'Assiut',
    'Sohag',
    'Qena',
    'Luxor',
    'Aswan',
    'Red Sea',
    'Matrouh',
    'North Sinai',
    'South Sinai',
    'New Valley',
  ],
};

export interface CustomerNote {
  id: string;
  name: Record<Lang, string>;
  location: Record<Lang, string>;
  quote: Record<Lang, string>;
  item: Record<Lang, string>;
}

export const CUSTOMER_NOTES: CustomerNote[] = [
  {
    id: 'rev-1',
    name: { ar: 'كريم المنصوري', en: 'Karim El-Mansoury' },
    location: { ar: 'الزمالك، القاهرة', en: 'Zamalek, Cairo' },
    quote: {
      ar: 'كنت دايماً بلاقي البناطيل الواسعة يا إما خامتها خفيفة أو شكلها بيتي. بنطلون أوبسيديان من فيلور وزنه تقيل وثابت ولبسته في مشاوير وسفر وبيفضل محافظ على قصّته.',
      en: 'Most relaxed pants lose structure after two washes. The Obsidian drape keeps its clean silhouette through travel and daily wear without pilling.',
    },
    item: { ar: 'بنطلون أوبسيديان', en: 'Obsidian Drape Pants' },
  },
  {
    id: 'rev-2',
    name: { ar: 'نور عبد الرحمن', en: 'Nour Abdelrahman' },
    location: { ar: 'جليم، الإسكندرية', en: 'Gleem, Alexandria' },
    quote: {
      ar: 'بنطلون صحارى الرملي مريح جداً في الحر ولونه رايق مع أي قميص أبيض. مقاس M طلع مضبوط بالظبط.',
      en: 'The Sahara washed sand pants are effortlessly breathable in coastal heat, and size M nailed my exact relaxed drape on the first order.',
    },
    item: { ar: 'بنطلون صحارى الرملي', en: 'Sahara Sand Pants' },
  },
  {
    id: 'rev-3',
    name: { ar: 'يوسف الشافعي', en: 'Youssef El-Shafei' },
    location: { ar: 'التجمع الخامس، القاهرة', en: 'New Cairo, Egypt' },
    quote: {
      ar: 'درجة السليت المعماري مختلفة وشيك جداً، والجيوب المخفية وقصّة الريلاكسد فيت خلت شكله أنضف بكتير. التوصيل وصل في يومين.',
      en: 'The slate-blue twill reads effortlessly clean thanks to the flush side pockets and relaxed silhouette. Arrived in Cairo within 48 hours.',
    },
    item: { ar: 'بنطلون سليت ريلاكسد', en: 'Slate Relaxed Pants' },
  },
];
