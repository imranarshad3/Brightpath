'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { SCHOOL_CONTACT } from '../lib/siteConfig';

export default function Footer() {
  const { t, lang } = useApp();
  const ur = lang === 'ur';

  const QUICK = [
    { href: '/', label: t.nav.home },
    { href: '/about', label: t.nav.about },
    { href: '/academics', label: t.nav.academics },
    { href: '/admissions', label: t.nav.admissions },
    { href: '/lms', label: t.nav.lms },
  ];

  const PORTALS = [
    { href: '/student/primary', label: ur ? 'طالب علم پورٹل' : 'Student Portal' },
    { href: '/parent', label: ur ? 'والدین پورٹل' : 'Parent Portal' },
    { href: '/teacher', label: ur ? 'اساتذہ پورٹل' : 'Teacher Portal' },
    { href: '/portals', label: ur ? 'تمام پورٹلز' : 'All Portals' },
  ];

  const hasContact = Boolean(SCHOOL_CONTACT.phone || SCHOOL_CONTACT.email || SCHOOL_CONTACT.address);
  const address = ur && SCHOOL_CONTACT.addressUr ? SCHOOL_CONTACT.addressUr : SCHOOL_CONTACT.address;

  return (
    <footer className="site-footer">
      <svg className="footer-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 62C240 18 420 4 720 22s480 54 720 14v54H0Z" />
      </svg>
      <div className="footer-grid">
        <div className="footer-brand-col">
          <span className="footer-logo">
            <img src="/images/logo.png" alt="" width="27" height="30" loading="lazy" />
          </span>
          <div>
            <b translate="no">{t.brandName}</b>
            <p>{t.footer.tagline}</p>
          </div>
        </div>

        <div className="footer-col">
          <h4>{t.footer.quickLinks}</h4>
          <p className="footer-links">
            {QUICK.map((l, i) => (
              <span key={l.href}>
                {i > 0 && <span className="dot-sep">|</span>}
                <Link href={l.href}>{l.label}</Link>
              </span>
            ))}
          </p>
        </div>

        <div className="footer-col">
          <h4>{t.footer.portals}</h4>
          <p className="footer-links">
            {PORTALS.map((l, i) => (
              <span key={l.href}>
                {i > 0 && <span className="dot-sep">|</span>}
                <Link href={l.href}>{l.label}</Link>
              </span>
            ))}
          </p>
        </div>

        <div className="footer-col">
          <h4>{t.footer.contactUs}</h4>
          {hasContact ? (
            <>
              {address && (
                <p className="footer-contact-line">
                  <Icon name="mapPin" size={15} />
                  <span>{address}</span>
                </p>
              )}
              {SCHOOL_CONTACT.phone && (
                <p className="footer-contact-line">
                  <Icon name="phone" size={15} />
                  <span dir="ltr">{SCHOOL_CONTACT.phone}</span>
                </p>
              )}
              {SCHOOL_CONTACT.email && (
                <p className="footer-contact-line">
                  <Icon name="mail" size={15} />
                  <a href={`mailto:${SCHOOL_CONTACT.email}`} dir="ltr">{SCHOOL_CONTACT.email}</a>
                </p>
              )}
              <p className="footer-contact-line">
                <Link href="/contact">{ur ? 'رابطہ صفحہ' : 'Contact page'}</Link>
              </p>
            </>
          ) : (
            <>
              <p className="footer-contact-line">{t.footer.contactUnavailable}</p>
              <p className="footer-contact-line">
                <Link href="/contact">{ur ? 'رابطہ صفحہ دیکھیں' : 'Open contact page'}</Link>
              </p>
            </>
          )}
        </div>
      </div>

      <div className="bottom">
        {t.footer.rights}
        <span className="dot-sep">|</span>
        <Link href="/privacy" className="inline-link">{t.footer.privacy}</Link>
        <span className="dot-sep">|</span>
        <Link href="/terms" className="inline-link">{t.footer.terms}</Link>
        <span className="dot-sep">|</span>
        <Link href="/gallery" className="inline-link">{t.nav.gallery}</Link>
      </div>
    </footer>
  );
}
