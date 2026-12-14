'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Surface the error for debugging without crashing the whole page.
    console.error(error);
  }, [error]);

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">Something went wrong</span>
        <h1>We hit an unexpected error</h1>
        <p>Please try again. If the problem continues, contact the school office.</p>
        <div
          style={{
            display: 'flex',
            gap: 10,
            justifyContent: 'center',
            marginTop: 18,
            flexWrap: 'wrap',
          }}
        >
          <button type="button" className="btn" onClick={() => reset()}>
            Try Again
          </button>
          <Link href="/" className="btn btn-ghost">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
