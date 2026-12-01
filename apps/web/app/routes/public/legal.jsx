import { useLoaderData, useLocation } from 'react-router';
import { Alert } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';
import { localeFromPath, stripLocale, tFor, useI18n } from '~/i18n';

/**
 * Privacy policy, terms of service and refund policy. Razorpay needs all three linked from the site
 * before it activates a live account. Contact details and the company name come from site settings.
 * Review the wording (especially refund windows) before launch; it is a sensible default, not legal advice.
 */

const UPDATED = '2026-11-29';

/** @typedef {{ h: string, p: string[] }} Section */
/** @typedef {{ titleKey: string, intro: string, sections: (c: { company: string, email: string, address: string }) => Section[] }} Doc */

/** @type {Record<string, Doc>} */
const DOCS = {
  '/privacy': {
    titleKey: 'footer.privacy',
    intro: 'This policy explains what personal data we collect when you use our website and courses, why we collect it, and the choices you have.',
    sections: ({ company, email }) => [
      { h: 'Who we are', p: [`${company} ("we", "us") runs this website and the courses, career tracks and internships offered on it. For any privacy question, write to ${email}.`] },
      { h: 'What we collect', p: [
        'Account details: your name, email address and profile photo from Google when you sign in, and the phone number and language you add to your profile.',
        'Orders and payments: what you bought, the amount, coupon used and payment status. Card, UPI and bank details are handled by Razorpay or your UPI app; we never see or store them. For direct UPI transfers we keep the UTR you submit so we can match it with our bank statement.',
        'Learning activity: the courses you are enrolled in, recordings you mark as watched, reviews you post and messages you send us.',
        'Forms: details you enter in the contact, demo class, internship and trainer application forms, including any résumé you upload.',
        'Technical data: your IP address, browser and pages visited, kept in server logs for security and to keep the site working.',
      ] },
      { h: 'How we use it', p: [
        'To run your account, give you access to what you bought, send receipts, login codes and course updates, and answer your messages.',
        'To prevent fraud and abuse, for example by limiting repeated login or form attempts.',
        'To improve our courses and website using aggregated, non-identifying statistics.',
        'We only send marketing emails if you subscribed to our newsletter, and every newsletter has an unsubscribe link.',
      ] },
      { h: 'Who we share it with', p: [
        'Service providers that help us run the platform: Razorpay (payments), Google (sign-in), our email provider, and our hosting and file storage providers. They process data only on our instructions.',
        'Your trainer sees your name and progress in the courses they teach.',
        'We do not sell your personal data. We share it with authorities only when the law requires it.',
      ] },
      { h: 'How long we keep it', p: ['We keep account and learning data while your account is active. Order and payment records are kept for 8 years as required by Indian tax law. Applications are kept for up to 2 years. Server logs are deleted after 90 days.'] },
      { h: 'Your choices', p: [`You can update your name, phone and language on your profile page. To get a copy of your data, correct it or delete your account, write to ${email} and we will reply within 30 days. Some records, such as invoices, may have to be kept by law.`] },
      { h: 'Cookies', p: ['We use a sign-in cookie to keep you logged in and a security cookie to protect forms. We store your theme and language choice in your browser. We do not use advertising cookies.'] },
      { h: 'Changes', p: ['If we change this policy we will update the date at the top of this page, and email you about important changes.'] },
    ],
  },
  '/terms': {
    titleKey: 'footer.terms',
    intro: 'These terms apply when you use this website or buy a course, career track or program from us. By creating an account or paying, you agree to them.',
    sections: ({ company, email, address }) => [
      { h: 'About us', p: [`This website is run by ${company}${address ? `, ${address}` : ''}. You can reach us at ${email}.`] },
      { h: 'Your account', p: [
        'Students sign in with Google. Keep your account to yourself: course access is for the person who enrolled and may not be shared or resold.',
        'We may suspend accounts that share access, abuse other learners or trainers, or try to break the platform.',
      ] },
      { h: 'Courses and access', p: [
        'Each course page describes what is included, the class mode, schedule and duration. Batch dates can move if a trainer is unavailable; we will tell you in advance and offer the next batch.',
        'Recordings and resources stay available in your dashboard for as long as the course is offered, unless the course page says otherwise.',
        'A certificate is issued on completion where the course page says one is included, subject to the attendance and project requirements your trainer announces.',
      ] },
      { h: 'Prices and payment', p: [
        'Prices are shown in Indian rupees and include applicable taxes unless stated otherwise. Coupons are applied at checkout and cannot be combined unless stated.',
        'Payments are processed by Razorpay or by direct UPI transfer. A UPI payment is confirmed once we match your UTR with our bank statement.',
        'Refunds follow our Refund and cancellation policy.',
      ] },
      { h: 'Content and conduct', p: [
        'Course videos, notes and code are for your own learning. Do not copy, record, publish or sell them.',
        'Reviews and messages you post must be honest and respectful. We may remove content that is abusive, misleading or unlawful.',
      ] },
      { h: 'Liability', p: [
        'We work hard to keep courses accurate and the site available, but we cannot guarantee uninterrupted access or specific job or exam outcomes.',
        'To the extent the law allows, our total liability for any claim is limited to the amount you paid for the course concerned.',
      ] },
      { h: 'Governing law', p: ['These terms are governed by the laws of India. Courts in our registered city have jurisdiction over any dispute. Please write to us first so we can try to resolve it.'] },
    ],
  },
  '/refund-policy': {
    titleKey: 'footer.refund',
    intro: 'We want you to be sure before you pay, which is why every course offers a free demo class. If something goes wrong after you enroll, this is how refunds and cancellations work.',
    sections: ({ email }) => [
      { h: 'Before the batch starts', p: ['If you cancel before your batch starts, we refund the full amount you paid.'] },
      { h: 'After the batch starts', p: [
        'You can ask for a full refund within 7 days of the batch start date, as long as you have attended no more than 2 live classes.',
        'After that, we do not refund, but we can move you to a later batch of the same course once at no cost.',
      ] },
      { h: 'If we cancel or reschedule', p: ['If we cancel a batch or move it by more than 14 days and the new date does not suit you, you get a full refund or a free move to another batch, whichever you prefer.'] },
      { h: 'Career tracks and programs', p: ['For bundles of several courses, the rules above apply to the bundle as a whole, based on the start date of its first course.'] },
      { h: 'Failed or duplicate payments', p: ['If money was deducted but your order did not go through, or you were charged twice, the extra amount is refunded automatically or on request, usually within 5 to 7 working days.'] },
      { h: 'How to ask for a refund', p: [
        `Write to ${email} from the email on your account with your order number and the reason. We reply within 2 working days.`,
        'Approved refunds go back to the original payment method within 5 to 7 working days. UPI transfers are refunded to the UPI ID or bank account they came from.',
      ] },
    ],
  },
};

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const path = stripLocale(new URL(request.url).pathname);
  if (!DOCS[path]) throw new Response('Not found', { status: 404 });
  return (await loadOr('/settings/public', { data: {} })).data;
}

/** @param {{ location: { pathname: string } }} args */
export const meta = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  const doc = DOCS[stripLocale(location.pathname)];
  return doc ? seo({ title: tFor(locale)(doc.titleKey), description: doc.intro, locale }) : [];
};

export default function Legal() {
  const settings = useLoaderData();
  const { pathname } = useLocation();
  const { t, locale } = useI18n();
  const doc = DOCS[stripLocale(pathname)];
  const ctx = {
    company: settings.company_name || 'The Coding Science',
    email: settings.support_email || settings.contact_email || 'support@thecodingscience.com',
    address: settings.address || '',
  };
  const date = new Intl.DateTimeFormat(`${locale}-IN`, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(UPDATED));
  return (
    <>
      <PageHeader photo="code-laptop" title={t(doc.titleKey)} intro={t('legal.updated', { date })} />
      <article lang="en" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {locale === 'hi' && <Alert tone="info" className="mb-8"><span lang="hi">{t('legal.englishOnly')}</span></Alert>}
        <p className="text-lg text-slate-700 dark:text-slate-300">{doc.intro}</p>
        {doc.sections(ctx).map((s) => (
          <section key={s.h} className="mt-10">
            <h2 className="text-xl font-bold">{s.h}</h2>
            {s.p.length === 1
              ? <p className="mt-3 text-slate-700 dark:text-slate-300">{s.p[0]}</p>
              : <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700 dark:text-slate-300">{s.p.map((x) => <li key={x}>{x}</li>)}</ul>}
          </section>
        ))}
      </article>
    </>
  );
}
