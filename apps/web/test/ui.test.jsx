import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { Badge, Button, Input } from '~/components/ui';
import { LEGACY_REDIRECTS, loader } from '~/routes/legacy-redirects.jsx';

describe('UI kit', () => {
  it('renders a Link when `to` is given', () => {
    const Stub = createRoutesStub([{ path: '/', Component: () => <Button to="/courses">Go</Button> }]);
    render(<Stub />);
    return screen.findByRole('link', { name: 'Go' }).then((el) => expect(el.getAttribute('href')).toBe('/courses'));
  });

  it('wires Input errors to aria-describedby', () => {
    render(<Input label="Email" error="Required" />);
    const input = screen.getByLabelText('Email');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Required');
  });

  it('renders badges', () => {
    render(<Badge tone="success">Paid</Badge>);
    expect(screen.getByText('Paid')).toBeTruthy();
  });
});

describe('legacy redirects', () => {
  it('301s old Flask paths and keeps the query string', () => {
    const res = loader({ request: new Request('https://x.test/blogs?page=2') });
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('/blog?page=2');
    expect(Object.keys(LEGACY_REDIRECTS)).toContain('/student-login');
  });
});

describe('auth guard', () => {
  it('sends signed-out visitors to the right login page with ?next', async () => {
    const { requireRole } = await import('~/features/auth/session');
    globalThis.fetch = async () => new Response(JSON.stringify({ data: { user: null, csrfToken: 't', otpPending: false } }), { status: 200 });
    const err = await requireRole('trainer', new Request('https://x.test/trainer/courses/3')).catch((e) => e);
    expect(err.status).toBe(302);
    expect(err.headers.get('Location')).toBe('/login/trainer?next=%2Ftrainer%2Fcourses%2F3');
  });

  it('sends a signed-in user of another role to their own home', async () => {
    const { requireRole } = await import('~/features/auth/session');
    globalThis.fetch = async () => new Response(JSON.stringify({ data: { user: { id: 1, role: 'student' }, csrfToken: 't' } }), { status: 200 });
    const err = await requireRole('admin', new Request('https://x.test/admin')).catch((e) => e);
    expect(err.headers.get('Location')).toBe('/dashboard');
  });

  it('redirects signed-in users away from login pages and enforces role-safe ?next', async () => {
    const { redirectIfSignedIn, safeNextForRole } = await import('~/features/auth/session');
    expect(safeNextForRole('/admin/users', 'student')).toBe('/dashboard');
    expect(safeNextForRole('/trainer/blog', 'student')).toBe('/dashboard');
    expect(safeNextForRole('/courses/python', 'student')).toBe('/courses/python');
    expect(safeNextForRole('//evil.com', 'admin')).toBe('/admin');

    globalThis.fetch = async () => new Response(JSON.stringify({ data: { user: { id: 2, role: 'trainer' }, csrfToken: 't', googleConfigured: true } }), { status: 200 });
    const err = await redirectIfSignedIn(new Request('https://x.test/login?next=%2Fadmin')).catch((e) => e);
    expect(err.status).toBe(302);
    expect(err.headers.get('Location')).toBe('/trainer');
  });

  it('clears cached CSRF token on logout', async () => {
    const { logout } = await import('~/features/auth/session');
    const { hasCsrfToken, setCsrfToken } = await import('~/lib/api');
    setCsrfToken('old-token');
    expect(hasCsrfToken()).toBe(true);
    globalThis.fetch = async () => new Response(null, { status: 204 });
    await logout();
    expect(hasCsrfToken()).toBe(false);
  });
});

describe('catalog helpers', () => {
  it('redirects parameterised legacy paths', () => {
    const res = loader({ request: new Request('https://x.test/career-track/data-analyst') });
    expect(res.headers.get('Location')).toBe('/career-tracks/data-analyst');
  });

  it('Cover renders generated artwork stable per title, and uses a real cover when given', async () => {
    const { Cover } = await import('~/components/blocks');
    const panel = render(<Cover title="Data Science" />).container;
    expect(panel.querySelector('img')).toBeNull();
    expect(panel.querySelector('svg')).not.toBeNull();
    const a = render(<Cover title="Python tips" />).container.innerHTML;
    const b = render(<Cover title="Python tips" />).container.innerHTML;
    expect(a).toBe(b);
    expect(render(<Cover src="/x.jpg" title="T" />).container.querySelector('img')?.getAttribute('src')).toBe('/x.jpg');
  });
});

describe('seo helper', () => {
  it('builds indexable Open Graph, Twitter, and absolute image tags by default', async () => {
    const { seo } = await import('~/lib/seo');
    const tags = seo({ title: 'Python', description: 'Learn Python live.', image: '/images/team/aaqib.jpg', path: '/courses/python' });
    expect(tags).toContainEqual({ name: 'robots', content: 'index, follow' });
    expect(tags).toContainEqual({ name: 'description', content: 'Learn Python live.' });
    expect(tags).toContainEqual({ property: 'og:image', content: 'https://thecodingscience.com/images/team/aaqib.jpg' });
    expect(tags).toContainEqual({ property: 'og:site_name', content: 'The Coding Science' });
    expect(tags).toContainEqual({ name: 'twitter:card', content: 'summary_large_image' });
    expect(tags).toContainEqual({ tagName: 'link', rel: 'canonical', href: 'https://thecodingscience.com/courses/python' });
  });

  it('supports explicit noindex without index, follow', async () => {
    const { seo } = await import('~/lib/seo');
    const tags = seo({ title: 'Admin', noindex: true });
    expect(tags).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
    expect(tags).not.toContainEqual({ name: 'robots', content: 'index, follow' });
  });
});

describe('SiteFooter', () => {
  it('renders only safe http(s) social links from settings', async () => {
    const { SiteFooter } = await import('~/components/layout/SiteFooter.jsx');
    const Stub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <SiteFooter
            socials={{
              linkedin: 'https://linkedin.com/company/thecodingscience',
              youtube: 'https://youtube.com/@thecodingscience',
              bad: 'javascript:alert(1)',
            }}
          />
        ),
      },
    ]);
    render(<Stub />);
    const linkedin = await screen.findByRole('link', { name: 'LinkedIn' });
    expect(linkedin.getAttribute('href')).toBe('https://linkedin.com/company/thecodingscience');
    expect(screen.getByRole('link', { name: 'YouTube' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'bad' })).toBeNull();
  });
});
