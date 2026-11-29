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
