import { useEffect, useState } from 'react';
import { Link, usePageTitle } from '../router.jsx';
import SectionHead from '../components/SectionHead.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Photo from '../components/Photo.jsx';
import Icon from '../components/Icon.jsx';
import { contact, images } from '../data/site.js';
import { listProducts } from '../api.js';

export default function Home() {
  usePageTitle('JOSYDES | Fashion design, candle scents and mental wellness');
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    listProducts({ active: true })
      .then((all) => {
        const fashion = all.filter((p) => p.category === 'fashion').slice(0, 2);
        const candles = all.filter((p) => p.category === 'candles').slice(0, 2);
        setFeatured([...fashion, ...candles]);
      })
      .catch(() => setFeatured([]));
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <h1>Relax. Create.<br />Connect.</h1>
              <p className="hero-sub">
                JOSYDES brings together clothing designed to be worn with confidence, candles made to slow your evening down,
                and wellness sessions that give you room to breathe.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link className="btn btn-jos" to="/shop">Shop the collection</Link>
                <Link className="btn btn-jos-outline" to="/wellness#book">Book a session</Link>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="hero-art">
                <div className="arch"><Photo src={images.lookbookGroup} alt="Three models in bold wave print outfits by the pool" focus="50% 40%" /></div>
                <div className="arch arch-small"><Photo src={images.lookbookPool} alt="Model in a wave print dress" /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THREE WORLDS */}
      <section className="section">
        <div className="container">
          <SectionHead title="Three ways to feel more like you" />
          <div className="row g-4 justify-content-center">
            <div className="col-md-6 col-lg-4">
              <article className="svc-card">
                <div className="arch"><Photo src={images.gownEmerald} alt="Green and gold sunflower print gown" focus="50% 30%" /></div>
                <div className="svc-body">
                  <h3>Fashion design</h3>
                  <p>Gowns, suits and bold prints, designed around movement and made to be worn often.</p>
                  <Link className="text-link" to="/shop?category=fashion">Shop fashion</Link>
                </div>
              </article>
            </div>
            <div className="col-md-6 col-lg-4">
              <article className="svc-card">
                <div className="arch"><Photo src={images.candleSeashell} alt="Two seashell candle holders with lit candles" focus="50% 55%" /></div>
                <div className="svc-body">
                  <h3>Candle scents</h3>
                  <p>Hand-poured candles in six scents, from soft vanilla cream to cherry blossom and chocolate mousse.</p>
                  <Link className="text-link" to="/shop?category=candles">Shop candles</Link>
                </div>
              </article>
            </div>
            <div className="col-md-6 col-lg-4">
              <article className="svc-card">
                <div className="arch arch-square"><Photo src={images.wellnessMeditation} alt="Woman meditating on a yoga mat in a park, surrounded by wellness habits: herbs, journaling, healthy food, yoga and walking" focus="50% 50%" /></div>
                <div className="svc-body">
                  <h3>Mental wellness</h3>
                  <p>One-to-one sessions for stress, overwhelm and the moments you need space to think.</p>
                  <Link className="text-link" to="/wellness#book">Book a session</Link>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="section">
        <div className="container">
          <SectionHead title="Curated for you" />
          <div className="row g-4">
            {featured.map((p) => (
              <div className="col-6 col-lg-3" key={p.id}><ProductCard p={p} /></div>
            ))}
          </div>
          <div className="text-center mt-5"><Link className="btn btn-jos-outline" to="/shop">View the full shop</Link></div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="section pb-0 section-cream" id="contact">
        <div className="container">
          <div className="cta-arch">
            <h2>Let’s create something beautiful.</h2>
            <p className="lead-sm">Call, message or email JOSYDES. We reply within two working days.</p>
            <div className="contact-inline">
              <a href={contact.telHref}><Icon name="phone" size={18} />{contact.phone}</a>
              <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={18} />WhatsApp</a>
              <a href={contact.emailHref}><Icon name="mail" size={18} />{contact.email}</a>
            </div>
            <Link className="btn btn-jos mt-3" to="/contact">Get in touch</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
