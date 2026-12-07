import type { Lang } from './products';

export const COPY: Record<
  Lang,
  {
    trainExplore: string;
    skipIntro: string;
    enterStore: string;
    introTagline: string;
    introFilmLabel: string;
    introPause: string;
    introPlay: string;
    introChapters: Array<{ kicker: string; title: string }>;
    watchFilm: string;
    navHome: string;
    navCollection: string;
    navCraft: string;
    navFit: string;
    searchLabel: string;
    wishlistLabel: string;
    bagLabel: string;
    themeToDark: string;
    themeToLight: string;
    themeDarkShort: string;
    themeLightShort: string;
    accountLabel: string;
    signInBtn: string;
    signUpBtn: string;
    signOutBtn: string;
    authWelcomeBack: string;
    authWelcomeSub: string;
    authCreateTitle: string;
    authCreateSub: string;
    continueWithGoogle: string;
    createWithGoogle: string;
    authBusy: string;
    authSyncNote: string;
    authPopupClosed: string;
    authPopupBlocked: string;
    authGenericError: string;
    authProfileTitle: string;
    authDisplayName: string;
    authPreferredSize: string;
    authOptionalHint: string;
    authSaveProfile: string;
    authSavedSuccess: string;
    authViewOrders: string;
    authVerifiedLabel: string;
    authSyncedTag: string;
    authEmailLabel: string;
    authPasswordLabel: string;
    authEmailSignInBtn: string;
    authEmailSignUpBtn: string;
    authOrDivider: string;
    authCheckEmailConfirm: string;
    authInvalidCreds: string;
    authConfigMissing: string;
    adminLinkLabel: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCta: string;
    heroSecondary: string;
    trendingTitle: string;
    viewAll: string;
    showingSaved: string;
    clearFilters: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortRating: string;
    resultsCount: (n: number) => string;
    emptyTitle: string;
    emptySubtitle: string;
    sizeLabel: string;
    colorLabel: string;
    priceLabel: string;
    addToCart: string;
    addedFeedback: string;
    soldOutSize: string;
    selectAvailableSize: string;
    sizeGuideToggle: string;
    backLabel: string;
    shareLabel: string;
    copiedLink: string;
    favoriteAdd: (name: string) => string;
    favoriteRemove: (name: string) => string;
    craftTitle: string;
    craftLead: string;
    pillars: Array<{ index: string; title: string; detail: string; stat: string }>;
    fitTitle: string;
    fitLead: string;
    heightLabel: string;
    weightLabel: string;
    drapeLabel: string;
    drapeTailored: string;
    drapeRelaxed: string;
    drapeOversized: string;
    recommendedSizeLabel: string;
    recommendedNote: (size: string) => string;
    applySizeHint: string;
    sizeColSize: string;
    sizeColWaist: string;
    sizeColHip: string;
    sizeColLength: string;
    sizeColHem: string;
    reviewsTitle: string;
    searchPlaceholder: string;
    searchEmpty: string;
    closeLabel: string;
    bagTitle: string;
    bagEmptyTitle: string;
    bagEmptySubtitle: string;
    bagBrowseCta: string;
    promoPlaceholder: string;
    promoApply: string;
    promoRemove: string;
    promoHint: string;
    promoInvalid: string;
    promoApplied: (code: string, pct: number) => string;
    subtotal: string;
    shipping: string;
    discount: string;
    total: string;
    proceedCheckout: string;
    checkoutTitle: string;
    backToBag: string;
    fieldName: string;
    fieldPhone: string;
    fieldCity: string;
    fieldAddress: string;
    paymentMethod: string;
    paymentCod: string;
    paymentCodSub: string;
    paymentInstapay: string;
    paymentInstapaySub: string;
    paymentVodafone: string;
    paymentVodafoneSub: string;
    instapayTransferTitle: string;
    instapayTransferHint: string;
    instapayAccountLabel: string;
    instapayAccountPlaceholder: string;
    instapayRefLabel: string;
    instapayRefPlaceholder: string;
    vodafoneTransferTitle: string;
    vodafoneTransferHint: string;
    vodafoneCopy: string;
    vodafoneCopied: string;
    vodafonePhoneLabel: string;
    vodafonePhonePlaceholder: string;
    vodafoneRefLabel: string;
    vodafoneRefPlaceholder: string;
    paymentBadgeLabel: string;
    placeOrder: string;
    orderConfirmedTitle: string;
    orderNumberLabel: string;
    orderPreparing: string;
    orderDeliveryNote: string;
    orderDeliveryNoteInstapay: string;
    orderDeliveryNoteVodafone: string;
    continueShopping: string;
    pastOrdersTitle: string;
    footerTagline: string;
    replayIntro: string;
    langSwitchLabel: string;
    rightsReserved: string;
    removeItem: (name: string) => string;
    decreaseQty: (name: string) => string;
    increaseQty: (name: string) => string;
    quickInspect: (name: string) => string;
    ordersHistoryBtn: string;
    newTag: string;
    signatureTag: string;
  }
> = {
  ar: {
    trainExplore: 'استكشف',
    skipIntro: 'تخطي',
    enterStore: 'دخول المتجر',
    introTagline: 'فن البنطلون العصري',
    introFilmLabel: 'الحملة · 2026',
    introPause: 'إيقاف مؤقت',
    introPlay: 'تشغيل',
    introChapters: [],
    watchFilm: '',
    navHome: 'الرئيسية',
    navCollection: 'المجموعة',
    navCraft: 'الخامات',
    navFit: 'المقاسات',
    searchLabel: 'بحث في المجموعة',
    wishlistLabel: 'المفضلة',
    bagLabel: 'حقيبة التسوق',
    themeToDark: 'التبديل إلى الوضع الليلي',
    themeToLight: 'التبديل إلى الوضع النهاري',
    themeDarkShort: 'ليلي',
    themeLightShort: 'نهاري',
    accountLabel: 'حسابي',
    signInBtn: 'تسجيل الدخول',
    signUpBtn: 'إنشاء حساب',
    signOutBtn: 'تسجيل الخروج',
    authWelcomeBack: 'مرحباً بعودتك',
    authWelcomeSub: 'سجّل دخولك لمزامنة قائمة المفضلة، المقاس المفضل، وسجل طلباتك في أي جهاز.',
    authCreateTitle: 'انضم إلى VELOR',
    authCreateSub: 'حدّد تفضيلاتك السريعة ثم أنشئ حسابك بنقرة واحدة عبر Google.',
    continueWithGoogle: 'المتابعة باستخدام Google',
    createWithGoogle: 'إنشاء حساب عبر Google',
    authBusy: 'جاري الاتصال بحسابك...',
    authSyncNote: 'يتم تسجيل الدخول بأمان عبر Supabase Auth وتُحفظ بياناتك بشكل خاص لك فقط.',
    authPopupClosed: 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.',
    authPopupBlocked: 'منع المتصفح فتح نافذة Google. يرجى السماح بالنوافذ المنبثقة والمحاولة مجدداً.',
    authGenericError: 'تعذّر إتمام تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.',
    authProfileTitle: 'ملفك الشخصي',
    authDisplayName: 'الاسم الظاهر',
    authPreferredSize: 'المقاس المفضل',
    authOptionalHint: 'اختياري — لتسهيل إتمام الطلب لاحقاً',
    authSaveProfile: 'حفظ التعديلات',
    authSavedSuccess: 'تم حفظ بيانات حسابك بنجاح',
    authViewOrders: 'عرض طلباتي المحفوظة',
    authVerifiedLabel: 'حساب موثّق',
    authSyncedTag: 'متصل بالسحابة',
    authEmailLabel: 'البريد الإلكتروني',
    authPasswordLabel: 'كلمة المرور',
    authEmailSignInBtn: 'دخول بالبريد الإلكتروني',
    authEmailSignUpBtn: 'إنشاء حساب بالبريد الإلكتروني',
    authOrDivider: 'أو',
    authCheckEmailConfirm: 'تم إنشاء الحساب! تحقق من بريدك الإلكتروني لتأكيد التسجيل ثم سجّل الدخول.',
    authInvalidCreds: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    authConfigMissing: 'يرجى إعداد مفاتيح Supabase (VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY) لتفعيل تسجيل الدخول.',
    adminLinkLabel: 'لوحة الإدارة',
    heroTitle: 'المجموعة',
    heroSubtitle: 'اكتشف بناطيل فاخرة بقصّات مريحة وتفاصيل نظيفة تدوم طويلاً',
    heroCta: 'استكشف الآن',
    heroSecondary: 'دليل المقاس',
    trendingTitle: 'الأكثر طلباً',
    viewAll: 'عرض الكل',
    showingSaved: 'القطع المحفوظة',
    clearFilters: 'إعادة ضبط',
    sortFeatured: 'المميزة',
    sortPriceAsc: 'الأقل سعراً',
    sortPriceDesc: 'الأعلى سعراً',
    sortRating: 'الأعلى تقييماً',
    resultsCount: (n) => `${n} ${n === 1 ? 'قطعة' : 'قطع'}`,
    emptyTitle: 'لا توجد قطع مطابقة',
    emptySubtitle: 'جرّب تصفية أخرى أو امسح كلمة البحث لعرض المجموعة كاملة.',
    sizeLabel: 'المقاس',
    colorLabel: 'اللون',
    priceLabel: 'السعر',
    addToCart: 'أضف إلى السلة',
    addedFeedback: 'تمت الإضافة للسلة',
    soldOutSize: 'غير متوفر',
    selectAvailableSize: 'اختر مقاساً متوفراً',
    sizeGuideToggle: 'جدول المقاسات (سم)',
    backLabel: 'رجوع',
    shareLabel: 'مشاركة القطعة',
    copiedLink: 'تم نسخ الرابط',
    favoriteAdd: (name) => `إضافة ${name} إلى المفضلة`,
    favoriteRemove: (name) => `إزالة ${name} من المفضلة`,
    craftTitle: 'مصمّم للحركة الهادئة',
    craftLead: 'نختار خيوط القطن المصري طويل التيلة بعناية لنقدّم بنطلوناً يجمع بين راحة اللبس اليومي وهيبة القصّة المفصّلة.',
    pillars: [
      {
        index: '01',
        title: 'قطن مصري 420 جرام',
        detail: 'نسيج كثيف معالج ضد الوبرة والانكماش يحفظ انسيابية الرجل الواسعة بعد كل غسلة.',
        stat: '100% قطن ممشّط',
      },
      {
        index: '02',
        title: 'كتان ساحلي مغسول',
        detail: 'مغسول بالإنزيمات الطبيعية لملمس بارد ناعم وتهوية عالية تناسب صيف المتوسط.',
        stat: '260 – 310 جرام',
      },
      {
        index: '03',
        title: 'قصّة معمارية متوازنة',
        detail: 'حجر مدروس بكسرات ناعمة لا تتكتل، مع خصر مرن مخفي وجيوب عميقة مؤمّنة.',
        stat: 'توصيل خلال 48 ساعة',
      },
    ],
    fitTitle: 'اعرف مقاسك بدقة',
    fitLead: 'أدخل طولك ووزنك وطريقة اللبس المفضلة لنرشّح لك المقاس الأنسب فوراً.',
    heightLabel: 'الطول (سم)',
    weightLabel: 'الوزن (كجم)',
    drapeLabel: 'الانسيابية المفضلة',
    drapeTailored: 'مضبوط أنيق',
    drapeRelaxed: 'مريح كلاسيك',
    drapeOversized: 'أوفر سايز واسع',
    recommendedSizeLabel: 'المقاس المقترح لك',
    recommendedNote: (size) => `مقاس ${size} يمنحك توازناً مثالياً عند الخصر وانسيابية طبيعية عند الكاحل.`,
    applySizeHint: 'استبدال مجاني للمقاس خلال 14 يوماً',
    sizeColSize: 'المقاس',
    sizeColWaist: 'الخصر',
    sizeColHip: 'الأرداف',
    sizeColLength: 'الطول',
    sizeColHem: 'الفتحة',
    reviewsTitle: 'تجارب عملاء VELOR',
    searchPlaceholder: 'ابحث باسم البنطلون أو اللون (عاجي، أسود، كارجو)...',
    searchEmpty: 'لا توجد نتائج لهذا البحث.',
    closeLabel: 'إغلاق',
    bagTitle: 'حقيبة التسوق',
    bagEmptyTitle: 'حقيبتك فارغة حالياً',
    bagEmptySubtitle: 'أضف قطعتك المفضلة من بناطيل VELOR لبدء الطلب.',
    bagBrowseCta: 'تصفح المجموعة',
    promoPlaceholder: 'كود الخصم (جرّب VELOR10)',
    promoApply: 'تطبيق',
    promoRemove: 'إزالة',
    promoHint: 'كود الترحيب: VELOR10 لخصم 10%',
    promoInvalid: 'كود الخصم غير صحيح. جرّب VELOR10 أو WELCOME15.',
    promoApplied: (code, pct) => `تم تفعيل ${code} — خصم ${pct}%`,
    subtotal: 'المجموع الفرعي',
    shipping: 'الشحن',
    discount: 'الخصم',
    total: 'الإجمالي',
    proceedCheckout: 'إتمام الطلب',
    checkoutTitle: 'بيانات التوصيل',
    backToBag: 'العودة للحقيبة',
    fieldName: 'الاسم الكامل',
    fieldPhone: 'رقم الموبايل',
    fieldCity: 'المحافظة / المدينة',
    fieldAddress: 'العنوان بالتفصيل',
    paymentMethod: 'طريقة الدفع',
    paymentCod: 'الدفع عند الاستلام',
    paymentCodSub: 'مع إمكانية المعاينة قبل الدفع',
    paymentInstapay: 'إنستا باي — InstaPay',
    paymentInstapaySub: 'تحويل بنكي فوري بالجنيه المصري',
    paymentVodafone: 'فودافون كاش',
    paymentVodafoneSub: 'تحويل فوري على محفظة VELOR',
    instapayTransferTitle: 'حوّل إجمالي الطلب إلى عنوان InstaPay الخاص بـ VELOR:',
    instapayTransferHint: 'افتح تطبيق InstaPay وحوّل على العنوان أعلاه ثم أدخل حسابك أو رقمك بالأسفل.',
    instapayAccountLabel: 'عنوان InstaPay أو رقم الموبايل المُحوِّل منه',
    instapayAccountPlaceholder: 'karim@instapay أو 01012345678',
    instapayRefLabel: 'رقم العملية المرجعي (اختياري)',
    instapayRefPlaceholder: 'مثال: IPN4829104',
    vodafoneTransferTitle: 'حوّل إجمالي الطلب إلى رقم محفظة VELOR:',
    vodafoneTransferHint: 'اطلب #7*9* أو استخدم تطبيق Ana Vodafone ثم أدخل رقم محفظتك بالأسفل.',
    vodafoneCopy: 'نسخ',
    vodafoneCopied: 'تم النسخ',
    vodafonePhoneLabel: 'رقم محفظة فودافون كاش المُحوِّل منها',
    vodafonePhonePlaceholder: '010 1234 5678',
    vodafoneRefLabel: 'رقم العملية المرجعي (اختياري)',
    vodafoneRefPlaceholder: 'مثال: 84920144',
    paymentBadgeLabel: 'طريقة الدفع',
    placeOrder: 'تأكيد الطلب',
    orderConfirmedTitle: 'تم تأكيد طلبك بنجاح',
    orderNumberLabel: 'رقم الطلب',
    orderPreparing: 'جاري تجهيز الشحنة',
    orderDeliveryNote: 'سنتواصل معك هاتفياً لتأكيد موعد التسليم خلال 24 – 48 ساعة. الدفع متاح عند الاستلام مع إمكانية المعاينة.',
    orderDeliveryNoteInstapay: 'تم تسجيل طلبك عبر InstaPay. سنراجع التحويل البنكي ونتواصل معك هاتفياً لتأكيد الشحن خلال 24 – 48 ساعة.',
    orderDeliveryNoteVodafone: 'تم تسجيل طلبك عبر فودافون كاش. سنراجع التحويل ونتواصل معك هاتفياً لتأكيد الشحن خلال 24 – 48 ساعة.',
    continueShopping: 'متابعة التسوق',
    pastOrdersTitle: 'طلباتك السابقة',
    footerTagline: 'دار مصرية معاصرة متخصصة في البناطيل والقصّات المريحة الفاخرة.',
    replayIntro: '',
    langSwitchLabel: 'English',
    rightsReserved: '© 2026 VELOR. جميع الحقوق محفوظة.',
    removeItem: (name) => `حذف ${name} من السلة`,
    decreaseQty: (name) => `تقليل كمية ${name}`,
    increaseQty: (name) => `زيادة كمية ${name}`,
    quickInspect: (name) => `عرض تفاصيل ${name}`,
    ordersHistoryBtn: 'طلباتي',
    newTag: 'جديد',
    signatureTag: 'إصدار الحملة',
  },
  en: {
    trainExplore: 'EXPLORE',
    skipIntro: 'Skip',
    enterStore: 'Enter Store',
    introTagline: 'The Art of Drape',
    introFilmLabel: 'Campaign · 2026',
    introPause: 'Pause',
    introPlay: 'Play',
    introChapters: [],
    watchFilm: '',
    navHome: 'Home',
    navCollection: 'Collection',
    navCraft: 'Fabrics',
    navFit: 'Fit Guide',
    searchLabel: 'Search collection',
    wishlistLabel: 'Saved items',
    bagLabel: 'Shopping bag',
    themeToDark: 'Switch to dark mode',
    themeToLight: 'Switch to light mode',
    themeDarkShort: 'Dark',
    themeLightShort: 'Light',
    accountLabel: 'Account',
    signInBtn: 'Sign In',
    signUpBtn: 'Sign Up',
    signOutBtn: 'Sign Out',
    authWelcomeBack: 'Welcome back',
    authWelcomeSub: 'Sign in to sync your saved favorites, preferred fit, and order history across devices.',
    authCreateTitle: 'Join VELOR',
    authCreateSub: 'Set your quick preferences, then create your private member profile with Google.',
    continueWithGoogle: 'Continue with Google',
    createWithGoogle: 'Create Account with Google',
    authBusy: 'Connecting your account...',
    authSyncNote: 'Secured by Supabase Authentication. Your profile and orders stay private to you.',
    authPopupClosed: 'The sign-in window was closed before completing.',
    authPopupBlocked: 'Popup was blocked by your browser. Please allow popups and try again.',
    authGenericError: 'Unable to complete sign-in right now. Please try again.',
    authProfileTitle: 'Your Profile',
    authDisplayName: 'Display Name',
    authPreferredSize: 'Preferred Size',
    authOptionalHint: 'Optional — speeds up future checkout',
    authSaveProfile: 'Save Changes',
    authSavedSuccess: 'Profile updated and synced',
    authViewOrders: 'View Saved Orders',
    authVerifiedLabel: 'Verified member',
    authSyncedTag: 'Cloud synced',
    authEmailLabel: 'Email Address',
    authPasswordLabel: 'Password',
    authEmailSignInBtn: 'Sign In with Email',
    authEmailSignUpBtn: 'Create Account with Email',
    authOrDivider: 'or',
    authCheckEmailConfirm: 'Account created! Please check your email to confirm, then sign in.',
    authInvalidCreds: 'Invalid email or password.',
    authConfigMissing: 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable sign-in.',
    adminLinkLabel: 'Admin Studio',
    heroTitle: 'The Collection',
    heroSubtitle: 'Explore timeless relaxed pants and clean silhouettes built for everyday comfort',
    heroCta: 'Explore',
    heroSecondary: 'Find Your Size',
    trendingTitle: 'Trending Now',
    viewAll: 'View all',
    showingSaved: 'Saved Pieces',
    clearFilters: 'Reset',
    sortFeatured: 'Featured',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortRating: 'Top Rated',
    resultsCount: (n) => `${n} ${n === 1 ? 'piece' : 'pieces'}`,
    emptyTitle: 'No matching pieces',
    emptySubtitle: 'Try another filter or clear your search to view the full collection.',
    sizeLabel: 'SIZE',
    colorLabel: 'COLOR',
    priceLabel: 'PRICE',
    addToCart: 'Add to Cart',
    addedFeedback: 'Added to Bag',
    soldOutSize: 'Sold out',
    selectAvailableSize: 'Select an available size',
    sizeGuideToggle: 'Size chart (cm)',
    backLabel: 'Go back',
    shareLabel: 'Share product',
    copiedLink: 'Link copied',
    favoriteAdd: (name) => `Save ${name} to favorites`,
    favoriteRemove: (name) => `Remove ${name} from favorites`,
    craftTitle: 'Tailored for Quiet Motion',
    craftLead: 'Long-staple Egyptian cotton shaped into architectural relaxed pants that move between leisure and evening effortlessly.',
    pillars: [
      {
        index: '01',
        title: '420 GSM Egyptian Cotton',
        detail: 'Dense anti-pill combed weave engineered to preserve its sculpted leg drape wash after wash.',
        stat: '100% Combed Cotton',
      },
      {
        index: '02',
        title: 'Washed Coastal Linen',
        detail: 'Enzyme-softened flax fibers built for airflow and sunlit summer comfort.',
        stat: '260 – 310 GSM',
      },
      {
        index: '03',
        title: 'Balanced Architecture',
        detail: 'Calculated rise and pleats that never bunch, finished with hidden stretch waists and deep pockets.',
        stat: '48h Express Delivery',
      },
    ],
    fitTitle: 'Find Your Drape',
    fitLead: 'Enter your height, weight, and preferred silhouette for an instant VELOR size recommendation.',
    heightLabel: 'Height (cm)',
    weightLabel: 'Weight (kg)',
    drapeLabel: 'Preferred Drape',
    drapeTailored: 'Clean Tailored',
    drapeRelaxed: 'Classic Relaxed',
    drapeOversized: 'Wide Oversized',
    recommendedSizeLabel: 'Recommended Size',
    recommendedNote: (size) => `Size ${size} gives balanced ease at the waist with a fluid taper to the ankle.`,
    applySizeHint: 'Free 14-day size exchange on all orders',
    sizeColSize: 'Size',
    sizeColWaist: 'Waist',
    sizeColHip: 'Hip',
    sizeColLength: 'Length',
    sizeColHem: 'Hem',
    reviewsTitle: 'Worn by Our Community',
    searchPlaceholder: 'Search by style or color (ivory, black, cargo)...',
    searchEmpty: 'No pants matched your search.',
    closeLabel: 'Close',
    bagTitle: 'Your Bag',
    bagEmptyTitle: 'Your bag is empty',
    bagEmptySubtitle: 'Add a pair of VELOR pants to begin checkout.',
    bagBrowseCta: 'Browse Collection',
    promoPlaceholder: 'Promo code (try VELOR10)',
    promoApply: 'Apply',
    promoRemove: 'Remove',
    promoHint: 'Use VELOR10 for 10% off your first order',
    promoInvalid: 'Invalid code. Try VELOR10 or WELCOME15.',
    promoApplied: (code, pct) => `${code} active — ${pct}% off`,
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    discount: 'Discount',
    total: 'Total',
    proceedCheckout: 'Proceed to Checkout',
    checkoutTitle: 'Delivery Details',
    backToBag: 'Back to bag',
    fieldName: 'Full Name',
    fieldPhone: 'Phone Number',
    fieldCity: 'City / Governorate',
    fieldAddress: 'Street Address',
    paymentMethod: 'Payment Method',
    paymentCod: 'Cash on Delivery',
    paymentCodSub: 'Pay in cash after inspecting your order',
    paymentInstapay: 'InstaPay',
    paymentInstapaySub: 'Instant bank transfer in EGP',
    paymentVodafone: 'Vodafone Cash',
    paymentVodafoneSub: 'Instant wallet transfer in EGP',
    instapayTransferTitle: 'Transfer total to the VELOR InstaPay address:',
    instapayTransferHint: 'Send via the InstaPay app, then enter your sender address or mobile number below.',
    instapayAccountLabel: 'Sender InstaPay Address or Mobile',
    instapayAccountPlaceholder: 'karim@instapay or 01012345678',
    instapayRefLabel: 'Transaction Reference (Optional)',
    instapayRefPlaceholder: 'e.g. IPN4829104',
    vodafoneTransferTitle: 'Transfer total to VELOR Vodafone Cash wallet:',
    vodafoneTransferHint: 'Dial *9*7# or use Ana Vodafone, then enter your sender wallet number below.',
    vodafoneCopy: 'Copy',
    vodafoneCopied: 'Copied',
    vodafonePhoneLabel: 'Sender Vodafone Cash Number',
    vodafonePhonePlaceholder: '010 1234 5678',
    vodafoneRefLabel: 'Transaction Reference (Optional)',
    vodafoneRefPlaceholder: 'e.g. 84920144',
    paymentBadgeLabel: 'Payment',
    placeOrder: 'Confirm Order',
    orderConfirmedTitle: 'Order Confirmed',
    orderNumberLabel: 'Order Reference',
    orderPreparing: 'Preparing Shipment',
    orderDeliveryNote: 'Our courier will call to confirm delivery within 24–48 hours. Inspection on delivery is included.',
    orderDeliveryNoteInstapay: 'Your InstaPay order is received. Once the instant transfer is verified, we will call to deliver within 24–48 hours.',
    orderDeliveryNoteVodafone: 'Your Vodafone Cash order is received. Once the transfer is verified, we will call to deliver within 24–48 hours.',
    continueShopping: 'Continue Shopping',
    pastOrdersTitle: 'Recent Orders',
    footerTagline: 'Contemporary house devoted to refined relaxed-fit pants.',
    replayIntro: '',
    langSwitchLabel: 'عربي',
    rightsReserved: '© 2026 VELOR. All rights reserved.',
    removeItem: (name) => `Remove ${name} from bag`,
    decreaseQty: (name) => `Decrease quantity of ${name}`,
    increaseQty: (name) => `Increase quantity of ${name}`,
    quickInspect: (name) => `View details for ${name}`,
    ordersHistoryBtn: 'Orders',
    newTag: 'New',
    signatureTag: 'Campaign Edit',
  },
};
