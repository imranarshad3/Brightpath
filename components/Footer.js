'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from './AppProvider';
import Icon from './Icons';

const SOCIALS = ['facebook', 'twitter', 'instagram', 'youtube'];

export default function Footer() {
  const { t, showToast } = useApp();
  const [email, setEmail] = useState('');

  function handleSubscribe(e) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      showToast(t.footer.newsletterInvalid);
      return;
    }
    setEmail('');
    showToast(t.footer.newsletterSuccess);
  }

  const QUICK = [
    { href: '/', label: t.nav.home },
    { href: '/about', label: t.nav.about },
    { href: '/academics', label: t.nav.academics },
    { href: '/admissions', label: t.nav.admissions },
    { href: '/lms', label: t.nav.lms },
  ];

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
          <h4>{t.footer.contactUs}</h4>
          <p className="footer-contact-line">
            <Icon name="phone" size={15} />
            <span dir="ltr">+92 300 1234567</span>
          </p>
          <p className="footer-contact-line">
            <Icon name="mail" size={15} />
            <span dir="ltr">info@brightpath.edu.pk</span>
          </p>
        </div>

        <div className="footer-col">
          <h4>{t.footer.followUs}</h4>
          <div className="footer-socials">
            {SOCIALS.map((s) => (
              <Link key={s} href="/contact" className="social-dot" aria-label={s}>
                <Icon name={s} size={16} />
              </Link>
            ))}
          </div>
          <h4 className="footer-sub-title">{t.footer.subscribeTitle}</h4>
          <form className="newsletter" onSubmit={handleSubscribe} noValidate>
            <label htmlFor="footer-newsletter" className="sr-only">
              {t.footer.newsletterPlaceholder}
            </label>
            <input
              id="footer-newsletter"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.footer.newsletterPlaceholder}
              autoComplete="email"
            />
            <button type="submit" aria-label={t.footer.subscribe}>
              <Icon name="send" size={16} />
            </button>
          </form>
        </div>
      </div>

      <div className="bottom">
        {t.footer.rights}
        <span className="dot-sep">|</span>
        <Link href="/about" className="inline-link">{t.footer.privacy}</Link>
        <span className="dot-sep">|</span>
        <Link href="/contact" className="inline-link">{t.footer.terms}</Link>
        <span className="dot-sep">|</span>
        <Link href="/gallery" className="inline-link">{t.nav.gallery}</Link>
      </div>
    </footer>
  );
}
