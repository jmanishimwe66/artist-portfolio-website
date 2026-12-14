import { Link, usePageTitle } from '../router.jsx';

export default function NotFound() {
  usePageTitle('Page not found | JOSYDES');
  return (
    <section className="page-missing">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1>We couldn’t find that page.</h1>
        <p className="mb-4">The link may be old, or the page may have moved.</p>
        <Link className="btn btn-jos" to="/">Back to home</Link>
      </div>
    </section>
  );
}
