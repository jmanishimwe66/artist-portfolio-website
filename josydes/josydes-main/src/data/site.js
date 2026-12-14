/* ==========================================================
   JOSYDES – site content. Edit text, prices and pictures here.
   Pictures live in src/assets/images (swap a file, keep the name).
   NOTE: prices below are placeholders – replace with your real ones.
   ========================================================== */
import gownEmerald from '../assets/images/gown-emerald-sunflower.jpg';
import gownBlackGold from '../assets/images/gown-black-gold-ruffle.jpg';
import gownOrange from '../assets/images/gown-orange-sash.jpg';
import gownWhite from '../assets/images/gown-white-crystal.jpg';
import dressSilver from '../assets/images/dress-silver-sculpted.jpg';
import suitNavy from '../assets/images/suit-navy-mandarin.jpg';
import jacketOlive from '../assets/images/jacket-olive-asymmetric.jpg';
import setBurgundy from '../assets/images/set-burgundy-couple.jpg';
import tuxedoIvory from '../assets/images/tuxedo-ivory.jpg';
import candleLavenderJar from '../assets/images/candle-lavender-jar.jpg';
import candleLavenderLayers from '../assets/images/candle-lavender-layers.jpg';
import candleCherry from '../assets/images/candle-cherry-blossom.jpg';
import candleChocolate from '../assets/images/candle-chocolate-mousse.jpg';
import candleVanilla from '../assets/images/candle-vanilla-twine.jpg';
import candleSeashell from '../assets/images/candle-seashell.jpg';
import wellnessMeditation from '../assets/images/wellness-meditation.jpg';
import wellnessPainting1 from '../assets/images/wellness-painting-1.jpg';
import wellnessPainting2 from '../assets/images/wellness-painting-2.jpg';
import lookbookPool from '../assets/images/lookbook-pool.png';
import lookbookGroup from '../assets/images/lookbook-group.png';

export const currency = { symbol: '$' };

/* Pictures used outside the shop (hero, about, home sections) */
export const images = {
  lookbookPool,
  lookbookGroup,
  gownEmerald,
  candleSeashell,
  candleLavenderLayers,
  wellnessMeditation,
  wellnessPainting1,
  wellnessPainting2,
};

export const nav = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Shop', to: '/shop' },
  { label: 'Wellness', to: '/wellness' },
  { label: 'Contact', to: '/contact' },
];

/* Owner contact details. Change them here once and every page follows. */
const OWNER_PHONE = '250785435158';
const OWNER_EMAIL = 'musajoselynes@gmail.com';

export const contact = {
  email: OWNER_EMAIL,
  phone: '+250 785 435 158',
  whatsapp: '+250 785 435 158',
  hours: 'Monday to Saturday, 9:00 to 18:00',
  emailHref: `mailto:${OWNER_EMAIL}`,
  telHref: `tel:+${OWNER_PHONE}`,
  whatsappHref: `https://wa.me/${OWNER_PHONE}`,
  whatsappNumber: OWNER_PHONE,
};

/** wa.me link, with an optional message already typed in. */
export function whatsAppLink(text) {
  const base = `https://wa.me/${OWNER_PHONE}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

const GOWN_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const SUIT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

/* focus = which part of the picture stays visible when it is cropped */
export const products = [
  /* ---------- Fashion ---------- */
  {
    id: 'wave-wrap-dress', category: 'fashion', name: 'Wave Print Wrap Dress', price: 120,
    note: 'Puff sleeves, wrap neckline, full skirt', sizes: GOWN_SIZES,
    art: { src: lookbookPool, alt: 'Model in a wave print wrap dress beside a pool', focus: '50% 62%' },
  },
  {
    id: 'emerald-bloom-gown', category: 'fashion', name: 'Emerald Bloom Gown', price: 320,
    note: 'Sunflower print mermaid gown with a sculpted ruffle shoulder', sizes: GOWN_SIZES,
    art: { src: gownEmerald, alt: 'Green and gold sunflower print mermaid gown with a ruffled shoulder', focus: '50% 40%' },
  },
  {
    id: 'black-gold-ruffle-gown', category: 'fashion', name: 'Black and Gold Ruffle Gown', price: 290,
    note: 'One-shoulder gown with an asymmetric ruffled hem', sizes: GOWN_SIZES,
    art: { src: gownBlackGold, alt: 'Model in a black and gold one-shoulder ruffle gown', focus: '50% 30%' },
  },
  {
    id: 'amber-flame-gown', category: 'fashion', name: 'Amber Flame Gown', price: 340,
    note: 'Beaded bodice with a sweeping orange sash', sizes: GOWN_SIZES,
    art: { src: gownOrange, alt: 'Beaded orange and gold gown on a mannequin', focus: '50% 35%' },
  },
  {
    id: 'crystal-bloom-gown', category: 'fashion', name: 'Crystal Bloom Cape Gown', price: 380,
    note: 'White gown with a crystal petal shoulder and cape sleeves', sizes: GOWN_SIZES,
    art: { src: gownWhite, alt: 'White gown with a crystal petal appliqué and cape sleeves', focus: '50% 30%' },
  },
  {
    id: 'silver-sculpted-dress', category: 'fashion', name: 'Silver Sculpted Mini Dress', price: 210,
    note: 'Textured silver fabric with a folded, bow-like bodice', sizes: GOWN_SIZES,
    art: { src: dressSilver, alt: 'Silver textured mini dress with a sculpted bodice', focus: '50% 35%' },
  },
  {
    id: 'burgundy-matching-set', category: 'fashion', name: 'Burgundy Matching Set', price: 360,
    note: 'Gold-embroidered gown and matching suit, sold as a pair', sizes: GOWN_SIZES,
    art: { src: setBurgundy, alt: 'Matching burgundy gown and suit with gold embroidery', focus: '50% 40%' },
  },
  {
    id: 'navy-mandarin-suit', category: 'fashion', name: 'Navy Mandarin Collar Suit', price: 250,
    note: 'Two-piece suit with a stand collar and toggle fastenings', sizes: SUIT_SIZES,
    art: { src: suitNavy, alt: 'Man in a navy mandarin collar suit', focus: '50% 30%' },
  },
  {
    id: 'olive-asymmetric-jacket', category: 'fashion', name: 'Olive Asymmetric Jacket', price: 180,
    note: 'Stand collar with an off-centre button closure', sizes: SUIT_SIZES,
    art: { src: jacketOlive, alt: 'Olive green jacket with an asymmetric button closure', focus: '50% 40%' },
  },
  {
    id: 'ivory-tuxedo', category: 'fashion', name: 'Ivory Three-Piece Tuxedo', price: 420,
    note: 'Black jacket with an ivory waistcoat and trousers', sizes: SUIT_SIZES,
    art: { src: tuxedoIvory, alt: 'Man in a black and ivory three-piece tuxedo', focus: '50% 35%' },
  },

  /* ---------- Candle scents ---------- */
  {
    id: 'vanilla-cream', category: 'candles', name: 'Vanilla Cream', price: 24,
    note: 'Soft vanilla, warm cream, a touch of musk',
    art: { src: candleVanilla, alt: 'Vanilla Cream candle in a glass jar tied with twine', focus: '50% 50%' },
  },
  {
    id: 'lavender-calm', category: 'candles', name: 'Lavender Calm', price: 24,
    note: 'Lavender, chamomile, white tea',
    art: { src: candleLavenderJar, alt: 'Lavender Calm candle in a lilac jar with lavender sprigs', focus: '50% 50%' },
  },
  {
    id: 'lavender-dream', category: 'candles', name: 'Lavender Dream', price: 28,
    note: 'Layered lavender wax with soft vanilla',
    art: { src: candleLavenderLayers, alt: 'Layered lavender candle beside dried lavender', focus: '50% 50%' },
  },
  {
    id: 'cherry-blossom', category: 'candles', name: 'Cherry Blossom', price: 26,
    note: 'Cherry blossom, peony, a hint of musk',
    art: { src: candleCherry, alt: 'Cherry Blossom candle surrounded by pink blossoms', focus: '50% 50%' },
  },
  {
    id: 'chocolate-mousse', category: 'candles', name: 'Chocolate Mousse', price: 28,
    note: 'Dark chocolate, cocoa, creamy vanilla',
    art: { src: candleChocolate, alt: 'Chocolate Mousse candle that looks like a dessert in a glass', focus: '50% 45%' },
  },
  {
    id: 'seashell-amber', category: 'candles', name: 'Seashell Amber', price: 30,
    note: 'Warm amber and sea salt in a shell holder',
    art: { src: candleSeashell, alt: 'Two candles in holders covered with seashells', focus: '50% 55%' },
  },
];

export const sessions = [
  { id: 'intro', name: 'Intro conversation', minutes: 20, price: 0,
    blurb: 'A short, free call to talk about what you need and whether we are a good fit.' },
  { id: 'reset', name: 'Mindful reset', minutes: 50, price: 40,
    blurb: 'One-to-one support for everyday stress, with breathing and grounding practices you can keep using.' },
  { id: 'express', name: 'Creative expression session', minutes: 60, price: 50,
    blurb: 'Use journaling, drawing or movement to make sense of how you feel. No skill needed.' },
  { id: 'burnout', name: 'Stress and burnout support', minutes: 60, price: 55,
    blurb: 'Space to unpack overload, set boundaries and plan realistic next steps.' },
];

export const timeSlots = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

export const wellnessFaq = [
  { q: 'What happens in a session?',
    a: 'We start by checking in on how you are. Then we talk, and when it helps, we use simple tools such as guided breathing, journaling prompts or a creative exercise. You leave with one or two small practices to try.' },
  { q: 'Is this therapy?',
    a: 'No. JOSYDES wellness sessions are supportive, reflective conversations. They are not a replacement for clinical diagnosis or treatment. If you need medical or psychological care, we will help you work out where to find it.' },
  { q: 'Can I reschedule or cancel?',
    a: 'Yes. Let us know at least 24 hours before your session and we will move it to another time at no cost.' },
  { q: 'Is what I share kept private?',
    a: 'Yes. Your conversations and booking details stay between you and your facilitator, unless there is a risk to your safety or someone else’s.' },
];

export const contactFaq = [
  { q: 'How long does delivery take?',
    a: 'Candles usually ship within 2 to 3 working days. Fashion pieces are made or finished to order, so allow one to two weeks. We will confirm timing when you order.' },
  { q: 'Can I request a custom design?',
    a: 'Yes. Tell us what you have in mind, including occasion, sizing and fabric preferences, and we will reply with options and a quote.' },
];
