import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  addToCart,
  applyProductRatings,
  buildSafePaymentSummary,
  calculateCartTotals,
  evaluatePromoCode,
  filterAndSortProducts,
  formatPrice,
  generateOrderNumber,
  getInitials,
  getIntroChapterIndex,
  normalizePhoneDigits,
  normalizePhoneNumber,
  recommendSize,
  removeFromCart,
  toggleWishlistId,
  updateCartQuantity,
  validateCheckoutForm,
  validateMemberProfile,
} from './storeLogic';

test('filterAndSortProducts filters by category, query, and wishlist', () => {
  const classic = filterAndSortProducts(PRODUCTS, {
    category: 'classic',
    query: '',
    sortBy: 'featured',
  });
  assert.equal(classic.length, 3);
  assert.ok(classic.every((p) => p.categories.includes('classic')));

  const arabicSearch = filterAndSortProducts(PRODUCTS, {
    category: 'all',
    query: 'سليت',
    sortBy: 'featured',
  });
  assert.equal(arabicSearch.length, 1);
  assert.equal(arabicSearch[0].id, 'vlr-04');

  const wideLeg = filterAndSortProducts(PRODUCTS, {
    category: 'wide-leg',
    query: '',
    sortBy: 'featured',
  });
  assert.ok(wideLeg.length >= 2);
  assert.ok(wideLeg.every((p) => p.categories.includes('wide-leg')));

  const relaxedFit = filterAndSortProducts(PRODUCTS, {
    category: 'relaxed-fit',
    query: '',
    sortBy: 'featured',
  });
  assert.ok(relaxedFit.length >= 2);
  assert.ok(relaxedFit.every((p) => p.categories.includes('relaxed-fit')));

  const savedOnly = filterAndSortProducts(PRODUCTS, {
    category: 'all',
    query: '',
    sortBy: 'featured',
    wishlistIds: ['vlr-02', 'vlr-05'],
    onlyWishlist: true,
  });
  assert.deepEqual(
    savedOnly.map((p) => p.id),
    ['vlr-02', 'vlr-05']
  );
});

test('all catalog products are uniformly priced at 650 EGP and sorting stays valid', () => {
  assert.ok(PRODUCTS.length > 0);
  assert.ok(PRODUCTS.every((p) => p.priceEgp === 650));

  const asc = filterAndSortProducts(PRODUCTS, {
    category: 'all',
    query: '',
    sortBy: 'price-asc',
  });
  const desc = filterAndSortProducts(PRODUCTS, {
    category: 'all',
    query: '',
    sortBy: 'price-desc',
  });
  assert.equal(asc.length, PRODUCTS.length);
  assert.equal(desc.length, PRODUCTS.length);
  assert.ok(asc[0].priceEgp <= asc[asc.length - 1].priceEgp);
  assert.ok(desc[0].priceEgp >= desc[desc.length - 1].priceEgp);
});

test('all catalog products unlock XS–XL and addToCart merges identical variants & guards unavailable sizes', () => {
  for (const product of PRODUCTS) {
    assert.deepEqual(product.availableSizes, ['XS', 'S', 'M', 'L', 'XL']);
  }

  const ivory = PRODUCTS[0];
  const restricted = { ...ivory, availableSizes: ['M', 'L'] as typeof ivory.availableSizes };
  const blocked = addToCart([], restricted, 'XS', 'ivory');
  assert.equal(blocked.length, 0);

  const xsAdded = addToCart([], ivory, 'XS', 'ivory');
  assert.equal(xsAdded.length, 1);

  const first = addToCart([], ivory, 'M', 'ivory');
  assert.equal(first.length, 1);
  assert.equal(first[0].quantity, 1);

  const merged = addToCart(first, ivory, 'M', 'ivory');
  assert.equal(merged.length, 1);
  assert.equal(merged[0].quantity, 2);

  const diffSize = addToCart(merged, ivory, 'S', 'ivory');
  assert.equal(diffSize.length, 2);
});

test('updateCartQuantity increments, removes at zero, and caps at 10', () => {
  const product = PRODUCTS[1];
  let cart = addToCart([], product, 'M', 'obsidian');
  const key = cart[0].key;

  cart = updateCartQuantity(cart, key, 12);
  assert.equal(cart[0].quantity, 10);

  cart = updateCartQuantity(cart, key, -10);
  assert.equal(cart.length, 0);

  cart = addToCart([], product, 'L', 'obsidian');
  cart = removeFromCart(cart, cart[0].key);
  assert.equal(cart.length, 0);
});

test('calculateCartTotals enforces flat 95 EGP shipping with no free-shipping unlock and applies promo codes', () => {
  const emptyTotals = calculateCartTotals([], null);
  assert.equal(emptyTotals.shippingEgp, 0);
  assert.equal(emptyTotals.freeShippingUnlocked, false);
  assert.equal(emptyTotals.totalEgp, 0);

  const ivory = PRODUCTS[0]; // 650 EGP
  const single = addToCart([], ivory, 'M', 'ivory');
  const singleTotals = calculateCartTotals(single, null);
  assert.equal(singleTotals.itemCount, 1);
  assert.equal(singleTotals.subtotalEgp, 650);
  assert.equal(singleTotals.shippingEgp, 95);
  assert.equal(singleTotals.freeShippingUnlocked, false);
  assert.equal(singleTotals.totalEgp, 745);

  // Even 5 items (3,250 EGP) still charges flat 95 EGP shipping — no complimentary shipping
  const fiveItems = updateCartQuantity(single, single[0].key, 4);
  const discounted = calculateCartTotals(fiveItems, 'welcome10');
  assert.equal(discounted.subtotalEgp, 3250);
  assert.equal(discounted.freeShippingUnlocked, false);
  assert.equal(discounted.shippingEgp, 95);
  assert.equal(discounted.discountPercent, 10);
  assert.equal(discounted.discountEgp, 325);
  assert.equal(discounted.totalEgp, 3020);

  // Repeat order cannot use WELCOME10
  const repeatOrder = calculateCartTotals(fiveItems, 'welcome10', true);
  assert.equal(repeatOrder.discountPercent, 0);
  assert.equal(repeatOrder.discountEgp, 0);
  assert.equal(repeatOrder.totalEgp, 3345);

  const blockedFirstOrder = evaluatePromoCode('welcome10', { hasPriorOrder: true });
  assert.equal(blockedFirstOrder.valid, false);
  assert.equal(blockedFirstOrder.reason, 'first_order_only');

  assert.equal(evaluatePromoCode('WELCOME10').discountPercent, 10);
  assert.equal(evaluatePromoCode('VELOR10').valid, false);
  assert.equal(evaluatePromoCode('WELCOME15').valid, false);
  assert.equal(evaluatePromoCode('BADCODE').valid, false);
});

test('recommendSize responds deterministically to dimensions and drape preference', () => {
  assert.equal(recommendSize({ heightCm: 160, weightKg: 52, fitPreference: 'relaxed' }), 'XS');
  assert.equal(recommendSize({ heightCm: 175, weightKg: 72, fitPreference: 'relaxed' }), 'M');
  assert.equal(recommendSize({ heightCm: 175, weightKg: 72, fitPreference: 'tailored' }), 'S');
  assert.equal(recommendSize({ heightCm: 175, weightKg: 72, fitPreference: 'oversized' }), 'L');
  assert.equal(recommendSize({ heightCm: 192, weightKg: 105, fitPreference: 'oversized' }), 'XL');
});

test('validateCheckoutForm rejects empty/invalid inputs and accepts valid data', () => {
  const emptyErrors = validateCheckoutForm(
    { fullName: '', phone: '123', city: '', address: 'st 1', paymentMethod: 'cod' },
    'ar'
  );
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.city);
  assert.ok(emptyErrors.address);

  const ok = validateCheckoutForm(
    {
      fullName: 'Karim Mansour',
      phone: '+20 101 234 5678',
      city: 'Cairo',
      address: '14 Hassan Sabry St, Zamalek',
      paymentMethod: 'cod',
    },
    'en'
  );
  assert.deepEqual(ok, {});

  const alexandriaOk = validateCheckoutForm(
    {
      fullName: 'Karim Mansour',
      phone: '+20 101 234 5678',
      city: 'Alexandria',
      address: '14 Hassan Sabry St, Gleem',
      paymentMethod: 'cod',
    },
    'ar'
  );
  assert.deepEqual(alexandriaOk, {});

  const unknownCity = validateCheckoutForm(
    {
      fullName: 'Karim Mansour',
      phone: '+20 101 234 5678',
      city: 'Atlantis',
      address: '14 Hassan Sabry St, Zamalek',
      paymentMethod: 'cod',
    },
    'ar'
  );
  assert.ok(unknownCity.city);
});

test('toggleWishlistId, formatPrice (always EGP), and generateOrderNumber work cleanly', () => {
  assert.deepEqual(toggleWishlistId([], 'vlr-01'), ['vlr-01']);
  assert.deepEqual(toggleWishlistId(['vlr-01'], 'vlr-01'), []);
  assert.equal(formatPrice(650, 13, 'ar'), '650 ج.م');
  assert.equal(formatPrice(650, 13, 'en'), 'EGP 650');
  assert.match(generateOrderNumber(123456), /^VLR-\d{4}$/);
});

test('validateCheckoutForm enforces Vodafone Cash payment inputs safely', () => {
  const baseCustomer = {
    fullName: 'Karim Mansour',
    phone: '+20 101 234 5678',
    city: 'Cairo',
    address: '14 Hassan Sabry St, Zamalek',
  };

  const badVoda = validateCheckoutForm(
    { ...baseCustomer, paymentMethod: 'vodafone_cash' },
    'ar',
    { vodafonePhone: '01112345678', vodafoneRef: '12' }
  );
  assert.ok(badVoda.vodafonePhone);
  assert.ok(badVoda.vodafoneRef);

  const okVoda = validateCheckoutForm(
    { ...baseCustomer, paymentMethod: 'vodafone_cash' },
    'ar',
    { vodafonePhone: '010 1234 5678', vodafoneRef: '84920144' }
  );
  assert.deepEqual(okVoda, {});
  assert.equal(
    buildSafePaymentSummary('vodafone_cash', { vodafonePhone: '010 1234 5678' }),
    'Vodafone Cash •••• 5678'
  );
});

test('catalog ratings follow 4.0-4.5 (8-13 reviews) with one 3.5/6 exception and update bidirectionally', () => {
  const exception = PRODUCTS.filter((p) => p.rating === 3.5 && p.reviewCount === 6);
  const regular = PRODUCTS.filter((p) => p.id !== exception[0]?.id);
  assert.equal(exception.length, 1);
  assert.ok(regular.every((p) => p.rating >= 4.0 && p.rating <= 4.5));
  assert.ok(regular.every((p) => p.reviewCount >= 8 && p.reviewCount <= 13));

  const lowerUpdate = applyProductRatings([PRODUCTS[0]], {
    [PRODUCTS[0].id]: [
      {
        id: 'r-1',
        productId: PRODUCTS[0].id,
        reviewerName: 'Omar',
        stars: 1,
        createdAt: '2026-12-08T00:00:00Z',
      },
    ],
  });
  assert.equal(lowerUpdate[0].reviewCount, PRODUCTS[0].reviewCount + 1);
  assert.ok(lowerUpdate[0].rating < PRODUCTS[0].rating);

  const higherUpdate = applyProductRatings([exception[0]], {
    [exception[0].id]: [
      {
        id: 'r-2',
        productId: exception[0].id,
        reviewerName: 'Nour',
        stars: 5,
        createdAt: '2026-12-08T00:00:00Z',
      },
    ],
  });
  assert.equal(higherUpdate[0].reviewCount, 7);
  assert.ok(higherUpdate[0].rating > 3.5);
});

test('validateMemberProfile enforces optional vs required names and phone bounds', () => {
  assert.deepEqual(validateMemberProfile({ displayName: '', phone: '' }, 'en', false), {});

  const missingNameAr = validateMemberProfile({ displayName: 'أ', phone: '' }, 'ar', true);
  assert.ok(missingNameAr.displayName);
  assert.equal(missingNameAr.phone, undefined);

  const badPhone = validateMemberProfile({ displayName: 'Nadia', phone: '12345' }, 'en', false);
  assert.equal(badPhone.displayName, undefined);
  assert.ok(badPhone.phone);

  const longName = validateMemberProfile(
    { displayName: 'A'.repeat(81), phone: '+20 100 123 4567' },
    'en',
    true
  );
  assert.ok(longName.displayName);
  assert.equal(longName.phone, undefined);

  assert.deepEqual(
    validateMemberProfile({ displayName: 'Omar Hassan', phone: '+20 101 234 5678' }, 'ar', true),
    {}
  );

  const missingRequiredPhone = validateMemberProfile({ displayName: 'Omar', phone: '' }, 'ar', false, true);
  assert.ok(missingRequiredPhone.phone);

  assert.equal(normalizePhoneDigits('010 1234 5678'), '201012345678');
  assert.equal(normalizePhoneDigits('+201012345678'), '201012345678');
  assert.equal(normalizePhoneDigits('00201012345678'), '201012345678');
  assert.equal(normalizePhoneDigits('+20 010 1234 5678'), '201012345678');
  assert.equal(normalizePhoneNumber('010 1234 5678'), '+201012345678');
});

test('getInitials handles full names, single tokens, and empty input', () => {
  assert.equal(getInitials(''), 'V');
  assert.equal(getInitials(null), 'V');
  assert.equal(getInitials('Karim Mansour'), 'KM');
  assert.equal(getInitials('velor@example.com'), 'VE');
});

test('getIntroChapterIndex maps video timestamps to all 5 chapters', () => {
  assert.equal(getIntroChapterIndex(0), 0);
  assert.equal(getIntroChapterIndex(1.24), 0);
  assert.equal(getIntroChapterIndex(1.25), 1);
  assert.equal(getIntroChapterIndex(2.35), 2);
  assert.equal(getIntroChapterIndex(3.45), 3);
  assert.equal(getIntroChapterIndex(4.55), 4);
  assert.equal(getIntroChapterIndex(6.5), 4);
});
