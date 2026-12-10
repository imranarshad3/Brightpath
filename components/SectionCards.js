'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import { ACADEMIC_SECTIONS } from '../lib/schoolData';
import Icon from './Icons';
import { SectionIllustration } from './Illustrations';

export const SECTIONS = ACADEMIC_SECTIONS;

export default function SectionCards() {
  const { tr, t } = useApp();
  return (
    <div className="grid grid-3">
      {ACADEMIC_SECTIONS.map((s) => (
        <div key={s.id} className={`card section-card ${s.cls}`}>
          <div className="section-card-top">
            <span className="chip">{tr(s.chip)}</span>
            <span className="section-age">{tr(s.ages)}</span>
          </div>
          <div className="section-illus">
            <SectionIllustration section={s.id} />
          </div>
          <h3>{tr(s.title)}</h3>
          <p>{tr(s.desc)}</p>
          <div className="card-cta">
            <Link href={s.href} className="btn">
              <span>{t.home.explore}</span>
              <Icon name="arrowRight" size={16} flipRtl />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
