import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

afterEach(cleanup);
import { FieldForm, StatusBadge } from '~/components/dash';
import { ApiRequestError } from '~/lib/api';
import { embedUrl } from '~/lib/embed';
import { describeNotification } from '~/routes/shared/notifications.jsx';
import { tFor } from '~/i18n';
import { MemoryRouter } from 'react-router';
import { LessonList } from '~/features/dash/LessonList';

describe('FieldForm', () => {
  const fields = /** @type {import('~/components/dash/FieldForm').Field[]} */ ([
    { name: 'title', label: 'Title' },
    { name: 'pricePaise', label: 'Price', type: 'money' },
    { name: 'outcomes', label: 'Outcomes', type: 'list' },
    { name: 'featured', label: 'Featured', type: 'checkbox' },
  ]);

  it('converts rupees to paise and lines to arrays, leaving empty fields to API defaults on create', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<FieldForm fields={fields} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'ML' } });
    fireEvent.change(screen.getByLabelText(/Price/), { target: { value: '4499.10' } });
    fireEvent.change(screen.getByLabelText('Outcomes'), { target: { value: 'SQL\n\n Python ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toEqual({ title: 'ML', pricePaise: 449910, outcomes: ['SQL', 'Python'], featured: false });
  });

  it('sends only changed fields when editing and shows API field errors', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new ApiRequestError(422, { code: 'validation_failed', message: 'Some fields are invalid', fields: { title: ['Too short'] } }));
    render(<FieldForm fields={fields} row={{ title: 'Old', price_paise: 100000, outcomes: ['A'], featured: true }} onSubmit={onSubmit} />);
    expect(/** @type {HTMLInputElement} */ (screen.getByLabelText(/Price/)).value).toBe('1000');
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'X' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Too short');
    expect(onSubmit.mock.calls[0][0]).toEqual({ title: 'X' });
    expect(screen.getByLabelText('Title').getAttribute('aria-invalid')).toBe('true');
  });
});

describe('dashboard helpers', () => {
  it('embeds YouTube, Vimeo and Drive links, and leaves others as links', () => {
    expect(embedUrl('https://youtu.be/abc123')).toBe('https://www.youtube-nocookie.com/embed/abc123');
    expect(embedUrl('https://www.youtube.com/watch?v=abc123&t=4')).toBe('https://www.youtube-nocookie.com/embed/abc123');
    expect(embedUrl('https://vimeo.com/76979871')).toBe('https://player.vimeo.com/video/76979871');
    expect(embedUrl('https://drive.google.com/file/d/XYZ/view')).toBe('https://drive.google.com/file/d/XYZ/preview');
    expect(embedUrl('https://zoom.us/rec/share/abc')).toBeNull();
    expect(embedUrl('not a url')).toBeNull();
  });

  it('describes notifications with a link', () => {
    expect(describeNotification({ type: 'payment.rejected', payload: { orderId: 4, note: 'Wrong UTR' } }, tFor('en')))
      .toEqual({ text: expect.stringContaining('Wrong UTR'), to: '/checkout/orders/4/upi' });
    expect(describeNotification({ type: 'course.recording', payload: { courseId: 2, courseTitle: 'Python', title: 'Loops' } }, tFor('en')).to).toBe('/dashboard/courses/2');
  });

  it('colours statuses', () => {
    render(<MemoryRouter><StatusBadge status="paid" /><StatusBadge status="submitted" /></MemoryRouter>);
    expect(screen.getByText('Paid').className).toContain('emerald');
    expect(screen.getByText('Submitted').className).toContain('amber');
  });
});

describe('LessonList', () => {
  const recordings = [
    { id: 1, title: 'Intro', provider: 'youtube', created_at: '2026-12-01' },
    { id: 2, title: 'Tokens', provider: 'vimeo', created_at: '2026-12-02' },
    { id: 3, title: 'APIs', provider: 'zoom', created_at: '2026-12-03' },
    { id: 4, title: 'Prompts', provider: 'drive', created_at: '2026-12-04' },
  ];

  it('marks watched, playing and up-next lessons, and plays the one clicked', () => {
    const onPlay = vi.fn();
    render(<MemoryRouter><LessonList recordings={recordings} completed={[1]} current={2} nextUp={recordings[2]} justDone={null} onPlay={onPlay} /></MemoryRouter>);
    const cards = screen.getAllByRole('button');
    expect(cards).toHaveLength(4);
    expect(cards[0].textContent).toContain('(watched)');
    expect(cards[1].getAttribute('aria-current')).toBe('true');
    expect(cards[1].textContent).toContain('Now playing');
    expect(cards[2].textContent).toContain('Up next');
    expect(cards[3].textContent).toContain('Google Drive');
    fireEvent.click(cards[3]);
    expect(onPlay).toHaveBeenCalledWith(4);
  });
});
