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
    authBusy: string;
    authSyncNote: string;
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
    authEmailRequired: string;
    authPasswordMin: string;
    authCheckEmailConfirm: string;
    authEmailExists: string;
    authPhoneRequired: string;
    authPhoneExists: string;
    authInvalidCreds: string;
    authConfigMissing: string;
    authOtpTitle: string;
    authOtpSubtitle: (email: string) => string;
    authOtpCodeLabel: string;
    authOtpPlaceholder: string;
    authOtpVerifyBtn: string;
    authOtpResendBtn: string;
    authOtpResentSuccess: string;
    authOtpInvalid: string;
    authBackLabel: string;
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
    rateProductTitle: string;
    submitRatingBtn: string;
    ratingSavedToast: string;
    reviewerNamePlaceholder: string;
    reviewCommentPlaceholder: string;
    reviewsLabel: string;
    noReviewsYet: string;
    starLabel: (n: number) => string;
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
    promoFirstOrderOnly: string;
    promoFirstOrderRemoved: string;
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
    paymentVodafone: string;
    paymentVodafoneSub: string;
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
    orderStatusLabels: Record<'preparing' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled', string>;
    orderDeliveryNote: string;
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
    authWelcomeSub: 'سجّل دخولك بالبريد الإلكتروني وكلمة المرور لمزامنة مفضلتك وسجل طلباتك.',
    authCreateTitle: 'انضم إلى VELOR',
    authCreateSub: 'أنشئ حسابك بالبريد الإلكتروني وكلمة المرور، وسنرسل لك كود تأكيد لتفعيل الدخول تلقائياً.',
    authBusy: 'جاري المعالجة...',
    authSyncNote: 'يتم تسجيل الدخول بأمان عبر البريد الإلكتروني وكلمة المرور مع التحقق بالكود.',
    authGenericError: 'تعذّر إتمام العملية حالياً. يرجى المحاولة مرة أخرى.',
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
    authEmailSignInBtn: 'تسجيل الدخول',
    authEmailSignUpBtn: 'إنشاء حساب وإرسال الكود',
    authEmailRequired: 'يرجى إدخال بريد إلكتروني صحيح.',
    authPasswordMin: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
    authCheckEmailConfirm: 'تم إرسال كود التأكيد المكون من 6 أرقام إلى بريدك الإلكتروني. أدخله بالأسفل لتسجيل الدخول مباشرة.',
    authEmailExists: 'هذا البريد الإلكتروني مسجّل بالفعل. يمكنك تسجيل الدخول مباشرة.',
    authPhoneRequired: 'يرجى إدخال رقم موبايل صحيح (10 إلى 15 رقماً).',
    authPhoneExists: 'رقم الموبايل هذا مسجّل بالفعل في حساب آخر. لا يمكن إنشاء أكثر من حساب بنفس الرقم.',
    authInvalidCreds: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    authConfigMissing: 'يرجى إعداد مفاتيح Supabase (VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY) لتفعيل تسجيل الدخول.',
    authOtpTitle: 'تأكيد البريد الإلكتروني',
    authOtpSubtitle: (email) => `أدخل كود التحقق المكون من 6 أرقام المرسل إلى ${email} لتسجيل الدخول تلقائياً.`,
    authOtpCodeLabel: 'كود التحقق (6 أرقام)',
    authOtpPlaceholder: 'أدخل الكود المكون من 6 أرقام',
    authOtpVerifyBtn: 'تأكيد الكود والدخول',
    authOtpResendBtn: 'إعادة إرسال الكود',
    authOtpResentSuccess: 'تم إعادة إرسال الكود إلى بريدك الإلكتروني.',
    authOtpInvalid: 'كود التحقق غير صحيح أو منتهي الصلاحية. حاول مرة أخرى.',
    authBackLabel: 'تعديل البيانات',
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
    rateProductTitle: 'قيّم هذه القطعة',
    submitRatingBtn: 'إرسال التقييم',
    ratingSavedToast: 'شكراً لك! تم حفظ تقييمك وتحديث تقييم القطعة.',
    reviewerNamePlaceholder: 'الاسم (اختياري)',
    reviewCommentPlaceholder: 'شاركنا رأيك في الخامة والمقاس (اختياري)...',
    reviewsLabel: 'آراء العملاء',
    noReviewsYet: 'كن أول من يشارك تقييمه لهذه القطعة.',
    starLabel: (n) => `${n} ${n === 1 ? 'نجمة' : 'نجوم'}`,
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
    searchPlaceholder: 'ابحث باسم البنطلون أو اللون (عاجي، أسود، وايد ليج)...',
    searchEmpty: 'لا توجد نتائج لهذا البحث.',
    closeLabel: 'إغلاق',
    bagTitle: 'حقيبة التسوق',
    bagEmptyTitle: 'حقيبتك فارغة حالياً',
    bagEmptySubtitle: 'أضف قطعتك المفضلة من بناطيل VELOR لبدء الطلب.',
    bagBrowseCta: 'تصفح المجموعة',
    promoPlaceholder: 'كود الخصم (جرّب WELCOME10)',
    promoApply: 'تطبيق',
    promoRemove: 'إزالة',
    promoHint: 'كود الطلب الأول: WELCOME10 لخصم 10%',
    promoInvalid: 'كود الخصم غير صحيح. استخدم WELCOME10 للطلب الأول.',
    promoFirstOrderOnly: 'كود الخصم WELCOME10 متاح للطلب الأول فقط.',
    promoFirstOrderRemoved: 'كود WELCOME10 متاح للطلب الأول فقط، لذلك تم إزالة الخصم من هذا الطلب. راجع الإجمالي ثم أعد التأكيد.',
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
    paymentVodafone: 'فودافون كاش',
    paymentVodafoneSub: 'تحويل فوري على محفظة VELOR',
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
    orderStatusLabels: {
      preparing: 'جاري تجهيز الشحنة',
      confirmed: 'تم التأكيد',
      shipped: 'تم الشحن',
      delivered: 'تم التسليم',
      cancelled: 'ملغي',
    },
    orderDeliveryNote: 'سنتواصل معك هاتفياً لتأكيد موعد التسليم خلال 24 – 48 ساعة. الدفع متاح عند الاستلام مع إمكانية المعاينة.',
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
    authWelcomeSub: 'Sign in with your email and password to sync your favorites and orders.',
    authCreateTitle: 'Join VELOR',
    authCreateSub: 'Create your account with email and password. We will email you a verification code to sign you in automatically.',
    authBusy: 'Connecting your account...',
    authSyncNote: 'Secured with Email & Password and one-time email verification.',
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
    authEmailSignInBtn: 'Sign In',
    authEmailSignUpBtn: 'Create Account & Send Code',
    authEmailRequired: 'Please enter a valid email address.',
    authPasswordMin: 'Password must be at least 6 characters.',
    authCheckEmailConfirm: 'A 6-digit verification code has been sent to your email. Enter it below to sign in right away.',
    authEmailExists: 'This email is already registered. Please sign in instead.',
    authPhoneRequired: 'Please enter a valid phone number (10–15 digits).',
    authPhoneExists: 'This phone number is already linked to another account. Only one account is allowed per phone number.',
    authInvalidCreds: 'Invalid email or password.',
    authConfigMissing: 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable sign-in.',
    authOtpTitle: 'Verify Your Email',
    authOtpSubtitle: (email) => `Enter the 6-digit verification code sent to ${email} to sign in automatically.`,
    authOtpCodeLabel: '6-Digit Verification Code',
    authOtpPlaceholder: 'Enter 6-digit code',
    authOtpVerifyBtn: 'Verify & Sign In',
    authOtpResendBtn: 'Resend Code',
    authOtpResentSuccess: 'A fresh verification code has been sent to your email.',
    authOtpInvalid: 'Invalid or expired verification code. Please check and try again.',
    authBackLabel: 'Back',
    adminLinkLabel: 'Admin Dashboard',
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
    rateProductTitle: 'Rate this piece',
    submitRatingBtn: 'Submit Rating',
    ratingSavedToast: 'Thank you! Your rating has updated this piece.',
    reviewerNamePlaceholder: 'Your name (optional)',
    reviewCommentPlaceholder: 'Share a note on fabric or fit (optional)...',
    reviewsLabel: 'Customer Reviews',
    noReviewsYet: 'Be the first to rate this piece.',
    starLabel: (n) => `${n} ${n === 1 ? 'star' : 'stars'}`,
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
    searchPlaceholder: 'Search by style or color (ivory, black, wide leg)...',
    searchEmpty: 'No pants matched your search.',
    closeLabel: 'Close',
    bagTitle: 'Your Bag',
    bagEmptyTitle: 'Your bag is empty',
    bagEmptySubtitle: 'Add a pair of VELOR pants to begin checkout.',
    bagBrowseCta: 'Browse Collection',
    promoPlaceholder: 'Promo code (try WELCOME10)',
    promoApply: 'Apply',
    promoRemove: 'Remove',
    promoHint: 'First-order code: WELCOME10 for 10% off',
    promoInvalid: 'Invalid code. Use WELCOME10 on your first order.',
    promoFirstOrderOnly: 'The WELCOME10 code is valid for your first order only.',
    promoFirstOrderRemoved: 'WELCOME10 is for first-time orders only, so the discount has been removed. Please review the total and confirm.',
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
    paymentVodafone: 'Vodafone Cash',
    paymentVodafoneSub: 'Instant wallet transfer in EGP',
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
    orderStatusLabels: {
      preparing: 'Preparing Shipment',
      confirmed: 'Confirmed',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
    orderDeliveryNote: 'Our courier will call to confirm delivery within 24–48 hours. Inspection on delivery is included.',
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
