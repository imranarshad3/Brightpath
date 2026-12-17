'use client';
import { useEffect, useId, useRef } from 'react';
import Icon from '../Icons';
import { EmptyIllustration } from '../Illustrations';
import { dayShort } from '../../lib/format';

export function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  const variantCls =
    variant === 'ghost'
      ? 'btn-ghost'
      : variant === 'green'
        ? 'btn-green'
        : variant === 'danger'
          ? 'btn-danger'
          : '';
  const sizeCls = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';
  const blockCls = block ? 'btn-block' : '';
  return (
    <button
      type={type}
      className={`btn ${variantCls} ${sizeCls} ${blockCls} ${className}`.trim()}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Card({ variant = 'default', className = '', children, ...rest }) {
  const extra =
    variant === 'pink' || variant === 'blue' || variant === 'green'
      ? `section-card ${variant}`
      : variant === 'stat'
        ? 'stat'
        : '';
  return (
    <div className={`card ${extra} ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export function Badge({ tone = 'purple', className = '', children }) {
  return <span className={`badge badge-${tone} ${className}`.trim()}>{children}</span>;
}

export function FormField({ label, htmlFor, error, hint, required, children }) {
  return (
    <div className="form-field">
      {label && (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {required && <span className="req" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ id, className = '', error, ...rest }) {
  return (
    <input
      id={id}
      className={`input ${error ? 'input-error' : ''} ${className}`.trim()}
      aria-invalid={error ? 'true' : undefined}
      {...rest}
    />
  );
}

export function Select({ id, className = '', children, ...rest }) {
  return (
    <select id={id} className={`input ${className}`.trim()} {...rest}>
      {children}
    </select>
  );
}

export function Textarea({ id, className = '', ...rest }) {
  return <textarea id={id} className={`input ${className}`.trim()} {...rest} />;
}

export function SearchBar({ value, onChange, placeholder = 'Search…', ariaLabel = 'Search' }) {
  const id = useId();
  const isUrdu = /[\u0600-\u06FF]/.test(`${placeholder} ${ariaLabel}`);
  return (
    <div className="search-wrap">
      <Icon name="search" size={17} className="search-icon" />
      <label htmlFor={id} className="sr-only">
        {ariaLabel}
      </label>
      <input
        id={id}
        type="search"
        className="input search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={() => onChange('')}
          aria-label={isUrdu ? 'تلاش صاف کریں' : 'Clear search'}
        >
          <Icon name="close" size={14} />
        </button>
      )}
    </div>
  );
}

export function FilterChips({ items, active, onSelect, ariaLabel = 'Filter options' }) {
  return (
    <div className="chips" role="group" aria-label={ariaLabel}>
      {items.map((item) => {
        const key = typeof item === 'string' ? item : item.value;
        const label = typeof item === 'string' ? item : item.label;
        const isActive = active === key;
        return (
          <button
            key={key}
            type="button"
            className={isActive ? 'active' : ''}
            aria-pressed={isActive}
            onClick={() => onSelect(key)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function Tabs({ tabs, active, onChange, ariaLabel = 'Sections' }) {
  return (
    <div className="tabs tabs-wrap" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const isSelected = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className={isSelected ? 'active' : ''}
            onClick={() => onChange(tab.id)}
          >
            {tab.icon && <Icon name={tab.icon} size={16} />}
            <span>{tab.label}</span>
            {tab.count != null && <span className="tab-count">{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Table({ columns, rows, emptyState, keyField = 'id' }) {
  if (!rows || rows.length === 0) {
    return emptyState || <EmptyState />;
  }
  return (
    <div className="table-scroll">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={c.numeric ? 'num' : ''}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={row[keyField] || idx}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label} className={c.numeric ? 'num' : ''}>
                  {c.render ? c.render(row, idx) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange, prevLabel = 'Previous', nextLabel = 'Next' }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <Button
        variant="ghost"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {prevLabel}
      </Button>
      <span className="page-meta num">
        {page} / {totalPages}
      </span>
      <Button
        variant="ghost"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {nextLabel}
      </Button>
    </nav>
  );
}

export function ProgressBar({ value = 0, label, showPercent = true }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="progress-item">
      {(label || showPercent) && (
        <div className="progress-head">
          <span>{label}</span>
          {showPercent && <b className="num">{clamped}%</b>}
        </div>
      )}
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <i style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export function ProgressRing({ value = 0, size = 110, label }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div
      className="ring"
      style={{ '--p': clamped, width: size, height: size }}
      role="img"
      aria-label={`${label ? `${label}: ` : ''}${clamped}%`}
    >
      <span className="num">{clamped}%</span>
    </div>
  );
}

const DAY_LABEL_MAP = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6,
};

export function BarChart({ data = [], primaryLabel = 'Present', secondaryLabel = 'Absent', lang = 'en', ariaLabel }) {
  const labelFor = (d) => {
    const dayIndex = d.day != null ? d.day : DAY_LABEL_MAP[d.label];
    return dayIndex != null ? dayShort(dayIndex, lang) || d.label : d.label;
  };
  return (
    <div>
      <div
        className="bars"
        role="img"
        aria-label={ariaLabel || (lang === 'ur' ? 'ہفتہ وار حاضری چارٹ' : 'Weekly attendance chart')}
      >
        {data.map((d) => {
          const label = labelFor(d);
          return (
            <div key={d.label ?? label} className="bar-wrap" title={`${label}: ${d.primary}% ${primaryLabel}`}>
              <span className="bar-val num">{d.primary}%</span>
              <div className="bar-pair">
                <div className="bar" style={{ height: `${Math.max(8, d.primary)}%` }} />
                {d.secondary != null && (
                  <div className="bar light" style={{ height: `${Math.max(4, d.secondary)}%` }} />
                )}
              </div>
              <small>{label}</small>
            </div>
          );
        })}
      </div>
      <div className="chart-legend">
        <span>
          <i className="dot dot-primary" aria-hidden="true" /> {primaryLabel}
        </span>
        <span>
          <i className="dot dot-secondary" aria-hidden="true" /> {secondaryLabel}
        </span>
      </div>
    </div>
  );
}

export function Avatar({ name = 'BP', size = 44, tone = 'purple' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  return (
    <span
      className={`avatar avatar-${tone}`}
      style={{ width: size, height: size, fontSize: Math.max(13, Math.round(size * 0.36)) }}
      aria-hidden="true"
    >
      {initials || 'BP'}
    </span>
  );
}

export function EmptyState({ title = 'Nothing to display', description = 'Try adjusting your filters or search.', action }) {
  return (
    <div className="empty-state" role="status">
      <EmptyIllustration />
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}

export function Skeleton({ height = 20, width = '100%', radius = 12 }) {
  return (
    <div
      className="skeleton"
      style={{ height, width, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

export function Modal({ open, onClose, title, children, footer, closeLabel = 'Close' }) {
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = panelRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={panelRef}
        className="modal-panel card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3 id={titleId}>{title}</h3>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            size="sm"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}
