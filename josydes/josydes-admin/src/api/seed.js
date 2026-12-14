/* ==========================================================
   Sample content used until the real backend is connected.

   IMPORTANT
   There are deliberately NO sample accounts, orders, bookings or messages
   here. Those only ever appear when they come from the backend, so the admin
   never shows made-up customers or fake orders.

   Catalogue content (pictures, products, sessions) and the website text are
   seeded so there is something to manage straight away.
   ========================================================== */
import gownEmerald from '../assets/seed/gown-emerald-sunflower.jpg';
import gownBlackGold from '../assets/seed/gown-black-gold-ruffle.jpg';
import gownOrange from '../assets/seed/gown-orange-sash.jpg';
import suitNavy from '../assets/seed/suit-navy-mandarin.jpg';
import candleCherry from '../assets/seed/candle-cherry-blossom.jpg';
import candleLavender from '../assets/seed/candle-lavender-jar.jpg';
import candleVanilla from '../assets/seed/candle-vanilla-twine.jpg';
import candleSeashell from '../assets/seed/candle-seashell.jpg';
import painting1 from '../assets/seed/wellness-painting-1.jpg';
import painting2 from '../assets/seed/wellness-painting-2.jpg';
import lookbookPool from '../assets/seed/lookbook-pool.jpg';

export const CATEGORIES = [
  { id: 'fashion', label: 'Fashion' },
  { id: 'candles', label: 'Candles' },
  { id: 'wellness', label: 'Wellness' },
  { id: 'lookbook', label: 'Lookbook' },
];

/* Which picture the website uses where. The backend stores this on the image. */
export const IMAGE_SLOTS = [
  { id: '', label: 'Not placed on a page (product or extra picture)' },
  { id: 'hero-main', label: 'Home – hero, large picture' },
  { id: 'hero-small', label: 'Home – hero, small picture' },
  { id: 'home-fashion', label: 'Home – "Fashion design" card' },
  { id: 'home-candles', label: 'Home – "Candle scents" card' },
  { id: 'home-wellness', label: 'Home – "Mental wellness" card' },
  { id: 'about-story', label: 'About – story picture' },
  { id: 'wellness-1', label: 'Wellness – top picture' },
  { id: 'wellness-2', label: 'Wellness – garden painting picture' },
  { id: 'shop-banner', label: 'Shop – banner picture' },
];

export const SEED_URLS = {
  'gown-emerald': gownEmerald, 'gown-black-gold': gownBlackGold, 'gown-orange': gownOrange, 'suit-navy': suitNavy,
  'candle-cherry': candleCherry, 'candle-lavender': candleLavender, 'candle-vanilla': candleVanilla, 'candle-seashell': candleSeashell,
  'painting-1': painting1, 'painting-2': painting2, 'lookbook-pool': lookbookPool,
};

const img = (seed, alt, category, day, slot = null) => ({
  id: 'img_' + seed, seed, src: null, alt, category, slot, createdAt: `2026-11-${day}T10:00:00.000Z`,
});

export const seedImages = [
  img('lookbook-pool', 'Wave print wrap dress by the pool', 'lookbook', '12', 'hero-small'),
  img('gown-emerald', 'Emerald Bloom Gown', 'fashion', '02', 'home-fashion'),
  img('candle-seashell', 'Seashell Amber candle', 'candles', '09', 'home-candles'),
  img('painting-1', 'Painting session in the garden', 'wellness', '10', 'wellness-1'),
  img('painting-2', 'Guided painting at the garden table', 'wellness', '11', 'wellness-2'),
  img('gown-black-gold', 'Black and Gold Ruffle Gown', 'fashion', '03'),
  img('gown-orange', 'Amber Flame Gown', 'fashion', '04'),
  img('suit-navy', 'Navy Mandarin Collar Suit', 'fashion', '05'),
  img('candle-cherry', 'Cherry Blossom candle', 'candles', '06'),
  img('candle-lavender', 'Lavender Calm candle', 'candles', '07'),
  img('candle-vanilla', 'Vanilla Cream candle', 'candles', '08'),
];

/* Products exactly as they appear on the website today. */
const GOWN_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const SUIT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const prod = (id, category, name, price, note, sizes, stock, imageSeed = null) => ({
  id, name, category, price, note, sizes, stock, active: true, imageSeed, image: null,
  createdAt: '2026-11-01T10:00:00.000Z',
});

export const seedProducts = [
  prod('wave-wrap-dress', 'fashion', 'Wave Print Wrap Dress', 120, 'Puff sleeves, wrap neckline, full skirt', GOWN_SIZES, 6, 'lookbook-pool'),
  prod('emerald-bloom-gown', 'fashion', 'Emerald Bloom Gown', 320, 'Sunflower print mermaid gown with a sculpted ruffle shoulder', GOWN_SIZES, 3, 'gown-emerald'),
  prod('black-gold-ruffle-gown', 'fashion', 'Black and Gold Ruffle Gown', 290, 'One-shoulder gown with an asymmetric ruffled hem', GOWN_SIZES, 4, 'gown-black-gold'),
  prod('amber-flame-gown', 'fashion', 'Amber Flame Gown', 340, 'Beaded bodice with a sweeping orange sash', GOWN_SIZES, 2, 'gown-orange'),
  prod('crystal-bloom-gown', 'fashion', 'Crystal Bloom Cape Gown', 380, 'White gown with a crystal petal shoulder and cape sleeves', GOWN_SIZES, 2),
  prod('silver-sculpted-dress', 'fashion', 'Silver Sculpted Mini Dress', 210, 'Textured silver fabric with a folded, bow-like bodice', GOWN_SIZES, 3),
  prod('burgundy-matching-set', 'fashion', 'Burgundy Matching Set', 360, 'Gold-embroidered gown and matching suit, sold as a pair', GOWN_SIZES, 2),
  prod('navy-mandarin-suit', 'fashion', 'Navy Mandarin Collar Suit', 250, 'Two-piece suit with a stand collar and toggle fastenings', SUIT_SIZES, 5, 'suit-navy'),
  prod('olive-asymmetric-jacket', 'fashion', 'Olive Asymmetric Jacket', 180, 'Stand collar with an off-centre button closure', SUIT_SIZES, 4),
  prod('ivory-tuxedo', 'fashion', 'Ivory Three-Piece Tuxedo', 420, 'Black jacket with an ivory waistcoat and trousers', SUIT_SIZES, 2),
  prod('vanilla-cream', 'candles', 'Vanilla Cream', 24, 'Soft vanilla, warm cream, a touch of musk', [], 18, 'candle-vanilla'),
  prod('lavender-calm', 'candles', 'Lavender Calm', 24, 'Lavender, chamomile, white tea', [], 14, 'candle-lavender'),
  prod('lavender-dream', 'candles', 'Lavender Dream', 28, 'Layered lavender wax with soft vanilla', [], 9),
  prod('cherry-blossom', 'candles', 'Cherry Blossom', 26, 'Cherry blossom, peony, a hint of musk', [], 12, 'candle-cherry'),
  prod('chocolate-mousse', 'candles', 'Chocolate Mousse', 28, 'Dark chocolate, cocoa, creamy vanilla', [], 7),
  prod('seashell-amber', 'candles', 'Seashell Amber', 30, 'Warm amber and sea salt in a shell holder', [], 2, 'candle-seashell'),
];

export const seedSessions = [
  { id: 'intro', name: 'Intro conversation', minutes: 20, price: 0, active: true, blurb: 'A short, free call to talk about what you need and whether we are a good fit.' },
  { id: 'reset', name: 'Mindful reset', minutes: 50, price: 40, active: true, blurb: 'One-to-one support for everyday stress, with breathing and grounding practices you can keep using.' },
  { id: 'express', name: 'Creative expression session', minutes: 60, price: 50, active: true, blurb: 'Use journaling, drawing or movement to make sense of how you feel. No skill needed.' },
  { id: 'burnout', name: 'Stress and burnout support', minutes: 60, price: 55, active: true, blurb: 'Space to unpack overload, set boundaries and plan realistic next steps.' },
];

/* Text shown on the website. Editable from the "Website content" page. */
export const seedContent = {
  home: {
    title: 'Relax. Create.',
    titleLine2: 'Connect.',
    sub: 'JOSYDES brings together clothing designed to be worn with confidence, candles made to slow your evening down, and wellness sessions that give you room to breathe.',
    fashion: 'Gowns, suits and bold prints, designed around movement and made to be worn often.',
    candles: 'Hand-poured candles in six scents, from soft vanilla cream to cherry blossom and chocolate mousse.',
    wellness: 'One-to-one sessions for stress, overwhelm and the moments you need space to think.',
  },
  shop: {
    title: 'Fashion and candle scents.',
    notice: 'Looking for something custom, a candle gift set or a wellness session voucher? Contact us and we will put it together.',
  },
  about: {
    title: 'Fashion, candlelight and a calmer mind.',
    heading: 'One idea, three ways to live it.',
    p1: 'We believe style is more than what you wear. It is how you express yourself, how you feel in your own skin and how you experience your day. That belief shapes everything we make and every session we offer.',
    p2: 'JOSYDES began with fashion design and grew into candle scents and mental wellness, because looking good, living in a calm space and feeling well belong together.',
  },
  wellness: {
    title: 'A quiet hour, just for you.',
    intro: 'Our wellness sessions are private, unhurried conversations that help you work through stress, change or overwhelm. We use simple tools like breathing, journaling and creative exercises, so you leave with something to practise.',
  },
  contact: {
    title: 'Let’s talk.',
    email: 'musajoselynes@gmail.com',
    phone: '+250 785 435 158',
    hours: 'Monday to Saturday, 9:00 to 18:00',
  },
};

export const seedSettings = {
  currency: '$',
  shippingFee: 0,
  freeShippingOver: 0,
  lowStockAt: 3,
  currencyNote: 'Prices are shown on the website with this symbol.',
  paymentNote: 'Online payment is not connected yet. Customers can contact you to place an order.',
  notifyEmail: 'musajoselynes@gmail.com',
  ordersOpen: true,
  bookingsOpen: true,
};

/* No demo accounts, orders, bookings or messages – they come from the backend. */
export const seedUsers = [];
export const seedOrders = [];
export const seedBookings = [];
export const seedMessages = [];
