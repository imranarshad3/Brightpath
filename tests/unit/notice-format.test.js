import { describe, expect, it } from 'vitest';
import { formatNotice, formatNotices } from '@/lib/noticeFormat';

const row = {
  id: 'n1',
  title: 'Winter Break Schedule',
  title_ur: 'سردیوں کی چھٹیوں کا شیڈول',
  body: 'School closed.',
  body_ur: 'اسکول بند رہے گا۔',
  category: 'Holidays',
  published_at: '2026-12-01T12:00:00+00:00',
  pinned: true,
};

describe('notice formatting', () => {
  it('localizes notice fields for English and Urdu', () => {
    const en = formatNotice(row, 'en');
    expect(en.title).toBe('Winter Break Schedule');
    expect(en.body).toBe('School closed.');
    expect(en.categoryLabel).toBe('Holidays');
    expect(en.date).toMatch(/2026/);
    expect(en.pinned).toBe(true);

    const ur = formatNotice(row, 'ur');
    expect(ur.title).toBe('سردیوں کی چھٹیوں کا شیڈول');
    expect(ur.body).toBe('اسکول بند رہے گا۔');
    expect(ur.categoryLabel).toBe('تعطیلات');
  });

  it('falls back to the English base fields when Urdu is missing', () => {
    const ur = formatNotice({ ...row, title_ur: null, body_ur: null }, 'ur');
    expect(ur.title).toBe('Winter Break Schedule');
    expect(ur.body).toBe('School closed.');
  });

  it('keeps unknown categories truthful and ignores invalid rows', () => {
    const [notice] = formatNotices(
      [null, { id: 'x', title: 'Custom', body: 'Body', category: 'Sports', published_at: null }],
      'en',
    );
    expect(notice.categoryLabel).toBe('Sports');
    expect(notice.date).toBe('');
    expect(formatNotices(null, 'en')).toEqual([]);
  });
});
