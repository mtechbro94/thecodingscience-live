import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';

import './styles/app.css';
import { useRevealOnScroll } from './lib/motion.js';

export const links = () => [
  { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
  { rel: 'icon', href: '/favicon.png', type: 'image/png' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap' },
];

// Dark by default; `light` only when the visitor picked it. `js-reveal` lets scroll reveals hide content
// until it scrolls in, and is dropped after 3s if the app never hydrates so nothing stays hidden.
const THEME_SCRIPT = `(function(){var d=document.documentElement;try{if(localStorage.getItem('theme')==='light')d.classList.add('light')}catch(e){}d.classList.add('js-reveal');setTimeout(function(){if(!window.__rv)d.classList.remove('js-reveal')},3000)})()`;

/** @param {{ children: import('react').ReactNode }} props */
export function Layout({ children }) {
  const { pathname } = useLocation();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#080808" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useRevealOnScroll();
  return <Outlet />;
}

/** @param {{ error: unknown }} props */
export function ErrorBoundary({ error }) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-sm font-medium uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300">{notFound ? '404' : 'Error'}</p>
      <h1 className="mt-3 text-5xl font-medium sm:text-6xl">{notFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400">
        {notFound ? "The page you're looking for doesn't exist or has moved." : 'Please try again in a moment.'}
      </p>
      <a href="/" className="btn-glow mt-10 inline-flex h-11 items-center rounded-full bg-brand-300 px-6 text-sm font-semibold text-slate-950">Back to home</a>
    </main>
  );
}
