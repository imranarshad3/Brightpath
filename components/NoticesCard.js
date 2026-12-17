'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import { Badge, Card } from './ui';
import { formatDate } from '@/lib/format';

export default function NoticesCard({ notices: liveNotices }) {
  const { lang, tr } = useApp();
  const notices = liveNotices || [];
  return (
    <Card>
      <div className="card-head">
        <h3>{lang === 'ur' ? 'تازہ اعلانات' : 'Recent Notices'}</h3>
        <Link href="/notices" className="text-link">
          {lang === 'ur' ? 'سب دیکھیں' : 'View All →'}
        </Link>
      </div>
      <div className="list-stack">
        {!notices.length && (
          <p className='text-muted'>
            {lang === 'ur' ? 'ابھی کوئی اعلان شائع نہیں ہوا۔' : 'No notices have been published yet.'}
          </p>
        )}
        {notices.slice(0, 3).map((n) => (
          <div key={n.id} className="row-item">
            <div>
              <strong>{tr(n.title)}</strong>
              <small>{formatDate(n.publishedAt || n.date, lang)}</small>
            </div>
            <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}
