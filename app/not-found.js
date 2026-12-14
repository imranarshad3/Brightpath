import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">404</span>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or may have moved.</p>
        <div
          style={{
            display: 'flex',
            gap: 10,
            justifyContent: 'center',
            marginTop: 18,
            flexWrap: 'wrap',
          }}
        >
          <Link href="/" className="btn">
            Back to Home
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
