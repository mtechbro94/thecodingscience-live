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
              linkedin: 'https://linkedin.com/in/aaqib-rashid-mir',
              website: 'https://thecodingscience.com',
              facebook: 'https://facebook.com/share/1HNErweGNF',
              instagram: 'https://instagram.com/aiwithaaqib?igsh=MXZtamFoaGxpaDFmNg==',
              youtube: 'https://www.youtube.com/@aiwithmir',
              bad: 'javascript:alert(1)',
            }}
          />
        ),
      },
    ]);
    render(<Stub />);
    const linkedin = await screen.findByRole('link', { name: 'LinkedIn' });
    expect(linkedin.getAttribute('href')).toBe('https://linkedin.com/in/aaqib-rashid-mir');
    expect(linkedin.querySelector('svg[data-icon="linkedin"]')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Website' }).getAttribute('href')).toBe('https://thecodingscience.com');
    expect(screen.getByRole('link', { name: 'Website' }).querySelector('svg[data-icon="website"]')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Facebook' }).getAttribute('href')).toBe('https://facebook.com/share/1HNErweGNF');
    expect(screen.getByRole('link', { name: 'Facebook' }).querySelector('svg[data-icon="facebook"]')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Instagram' }).getAttribute('href')).toBe('https://instagram.com/aiwithaaqib?igsh=MXZtamFoaGxpaDFmNg==');
    expect(screen.getByRole('link', { name: 'Instagram' }).querySelector('svg[data-icon="instagram"]')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'YouTube' }).getAttribute('href')).toBe('https://www.youtube.com/@aiwithmir');
    expect(screen.getByRole('link', { name: 'YouTube' }).querySelector('svg[data-icon="youtube"]')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'bad' })).toBeNull();
  });
});

describe('CertificateTemplate', () => {
  it('renders all 5 certificate template variants cleanly with signatures and IDs', async () => {
    const { CertificateTemplate } = await import('~/components/blocks');
    const cases = [
      { kind: 'course', name: 'Summi Zargar', course_title: 'Machine Learning', code: 'TCS-CC-2026-0001', subtitle: /O F\s+C O U R S E\s+C O M P L E T I O N/ },
      { kind: 'internship', name: 'Ms Preeti Yadav', course_title: 'AI Intern', code: 'TCS-IN-2026-0001', subtitle: /O F\s+I N T E R N S H I P\s+C O M P L E T I O N/ },
      { kind: 'program', name: 'Sagar Ali', course_title: 'AI Innovators', code: 'TCS-PC-2026-0001', subtitle: /O F\s+P R O G R A M\s+C O M P L E T I O N/ },
      { kind: 'appreciation', name: 'Mehak Priya', course_title: 'Community Event', code: 'TCS-AP-2026-0001', subtitle: /O F\s+A P P R E C I A T I O N/ },
      { kind: 'participation', name: 'Sahil Kumar', course_title: 'Agentic AI BootCamp', venue: 'Online', code: 'TCS-PA-2026-0001', subtitle: /O F\s+P A R T I C I P A T I O N/ },
    ];
    for (const c of cases) {
      const { unmount } = render(<CertificateTemplate cert={c} />);
      expect(screen.getByText(c.name)).toBeTruthy();
      expect(screen.getByText(c.course_title)).toBeTruthy();
      expect(screen.getByText(c.subtitle)).toBeTruthy();
      expect(screen.getByText(`Certificate ID: ${c.code}`)).toBeTruthy();
      expect(screen.getByText('Er. Aaqib Rashid')).toBeTruthy();
      expect(screen.getByText('Aamir Hameed Mir')).toBeTruthy();
      expect(screen.getByText('Muzamil Aslam')).toBeTruthy();
      unmount();
    }

    const { container } = render(
      <>
        <CertificateTemplate
          cert={{ kind: 'course', name: 'Amina', course_title: 'Python', code: 'TCS-CC-2026-1001', trainer_name: 'Er. Aaqib Mir', qr_data_url: 'data:image/png;base64,AA==' }}
          cinNumber="U12345JK2026PTC000111"
        />
        <CertificateTemplate cert={{ kind: 'participation', name: 'Bilal', course_title: 'Bootcamp', code: 'TCS-PA-2026-1002' }} />
      </>,
    );
    expect(screen.getByText('Er. Aaqib Mir')).toBeTruthy();
    expect(screen.getByText('U12345JK2026PTC000111')).toBeTruthy();
    expect(screen.getByAltText('QR code to verify TCS-CC-2026-1001')).toBeTruthy();
    const sealIds = Array.from(container.querySelectorAll('defs path')).map((el) => el.id);
    expect(new Set(sealIds).size).toBe(sealIds.length);
  });
});
