'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import { Badge, Card } from './ui';

export default function NoticesCard() {
  const { lang, tr, notices } = useApp();
  return (
    <Card>
      <div className="card-head">
        <h3>{lang === 'ur' ? 'تازہ اعلانات' : 'Recent Notices'}</h3>
        <Link href="/notices" className="text-link">
          {lang === 'ur' ? 'سب دیکھیں' : 'View All →'}
        </Link>
      </div>
      <div className="list-stack">
        {notices.slice(0, 3).map((n) => (
          <div key={n.id} className="row-item">
            <div>
              <strong>{tr(n.title)}</strong>
              <small>{n.date}</small>
            </div>
            <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}
