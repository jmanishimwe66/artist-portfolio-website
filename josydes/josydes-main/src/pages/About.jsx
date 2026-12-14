import { Link, usePageTitle } from '../router.jsx';
import SectionHead from '../components/SectionHead.jsx';
import Photo from '../components/Photo.jsx';
import { images } from '../data/site.js';

export default function About() {
  usePageTitle('About | JOSYDES');

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <h1>Fashion, candlelight and a calmer mind.</h1>
        </div>
      </section>

      {/* STORY */}
      <section className="section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-5">
              <div className="story-img"><div className="arch"><Photo src={images.lookbookPool} alt="Model in a wave print dress beside a pool" focus="50% 58%" /></div></div>
            </div>
            <div className="col-lg-7 prose">
              <h2 className="display-2 mb-4">One idea, three ways to live it.</h2>
              <p>
                We believe style is more than what you wear. It is how you express yourself, how you feel in your own skin
                and how you experience your day. That belief shapes everything we make and every session we offer.
              </p>
              <p>
                JOSYDES began with fashion design and grew into candle scents and mental wellness, because looking good,
                living in a calm space and feeling well belong together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="section section-beige">
        <div className="container">
          <SectionHead title="What guides us" />
          <div className="row g-5">
            <div className="col-md-4"><div className="value"><h3>Expression</h3><p>Everyone deserves to look and feel like themselves. We design and curate with individuality first.</p></div></div>
            <div className="col-md-4"><div className="value"><h3>Calm</h3><p>From scent to conversation, we create space to slow down, breathe and reset.</p></div></div>
            <div className="col-md-4"><div className="value"><h3>Care</h3><p>We take time with every garment, every candle and every person who books a session.</p></div></div>
          </div>
        </div>
      </section>

      <section className="section pb-0 section-cream">
        <div className="container">
          <div className="cta-arch">
            <h2>Come and meet JOSYDES.</h2>
            <div className="d-flex flex-wrap gap-3 justify-content-center">
              <Link className="btn btn-jos" to="/shop">Shop now</Link>
              <Link className="btn btn-jos-outline" to="/wellness#book">Book a session</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
