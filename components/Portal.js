'use client';
import Icon from './Icons';

/**
 * Shared premium portal surfaces. These keep every dashboard on the same
 * editorial rhythm: ink hero, ivory stat tiles and quiet white panels.
 */
export function PortalHero({
  eyebrow,
  title,
  subtitle,
  chips = [],
  actions = null,
  monogram = null,
  portrait = null,
  className = '',
  children,
}) {
  return (
    <section className={`portal-hero ${className}`}>
      {eyebrow && <span className="ph-eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
      {chips.length > 0 && (
        <div className="ph-meta">
          {chips.map((chip) => (
            <span key={chip.label || chip} className={`ph-chip ${chip.gold ? 'gold' : ''}`}>
              {chip.icon && <Icon name={chip.icon} size={14} />}
              {chip.label || chip}
            </span>
          ))}
        </div>
      )}
      {actions && <div className="ph-actions">{actions}</div>}
      {monogram && <span className="ph-monogram" aria-hidden="true">{monogram}</span>}
      {portrait}
      {children}
    </section>
  );
}

export function StatTile({
  tone = 'purple',
  icon,
  label,
  value,
  note,
  delta,
  deltaDir = 'up',
  children,
}) {
  return (
    <article className={`portal-stat tone-${tone}`}>
      <div className="ps-top">
        <span className="ps-label">{label}</span>
        {icon && (
          <span className="ps-icon" aria-hidden="true">
            <Icon name={icon} size={18} />
          </span>
        )}
      </div>
      {value !== undefined && <span className="ps-value">{value}</span>}
      {note && <span className="ps-note">{note}</span>}
      {delta && <span className={`ps-delta ${deltaDir}`}>{delta}</span>}
      {children}
    </article>
  );
}

export function Panel({ eyebrow, title, subtitle, action, children, className = '' }) {
  return (
    <section className={`portal-panel ${className}`}>
      {(title || action) && (
        <header className="portal-panel-head">
          <div>
            {eyebrow && <span className="pp-eyebrow">{eyebrow}</span>}
            {title && <h3>{title}</h3>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PortalRow({ mark, markTone = '', title, meta, action, time, timeLabel }) {
  return (
    <div className="portal-row">
      {time ? (
        <span className="time-pill">
          {time}
          {timeLabel && <span>{timeLabel}</span>}
        </span>
      ) : (
        mark && <span className={`pr-mark ${markTone}`} aria-hidden="true">{mark}</span>
      )}
      <div className="pr-body">
        <span className="pr-title">{title}</span>
        {meta && <span className="pr-meta">{meta}</span>}
      </div>
      {action && <div className="pr-action">{action}</div>}
    </div>
  );
}

export function QuickAction({ href, onClick, icon, label, hint }) {
  const Comp = href ? 'a' : 'button';
  return (
    <Comp
      {...(href ? { href } : { type: 'button', onClick })}
      className="portal-action"
    >
      <span className="pa-icon" aria-hidden="true">
        <Icon name={icon} size={17} />
      </span>
      <span>{label}</span>
      {hint && <small>{hint}</small>}
    </Comp>
  );
}

export function PortalNote({ icon = 'sparkles', title, children }) {
  return (
    <div className="portal-note">
      <span className="pn-icon" aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <div>
        <b>{title}</b>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function ProgressList({ items }) {
  return (
    <div className="portal-progress">
      {items.map((item) => (
        <div className="pp-item" key={item.label}>
          <div className="pp-line">
            <span>{item.label}</span>
            <b>{item.pct}%</b>
          </div>
          <div className="pp-track">
            <div
              className={`pp-fill ${item.gold ? 'gold' : ''}`}
              style={{ width: `${Math.max(0, Math.min(100, item.pct))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
