import { formatINR } from '@tcs/shared';
import { env } from '../config/env.js';

/**
 * Transactional email templates (English). Each returns { subject, text, html }.
 * Plain inline-styled HTML keeps the dependency list short; text parts are always included.
 */

const esc = (/** @type {string} */ s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const button = (/** @type {string} */ href, /** @type {string} */ label) =>
  `<p><a href="${esc(href)}" style="display:inline-block;background:#1a5aa8;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:600">${esc(label)}</a></p>`;
const wrap = (/** @type {string} */ body) =>
  `<div lang="en" style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;padding:24px;color:#0f172a;line-height:1.5"><p style="margin:0 0 24px"><img src="${esc(env.WEB_ORIGIN)}/brand/logo-email.png" alt="The Coding Science" width="240" style="display:block;width:240px;max-width:100%;height:auto;border:0"></p>${body}<p style="color:#64748b;font-size:12px;margin-top:32px">The Coding Science · thecodingscience.com</p></div>`;

/** @typedef {{ subject: string, text: string, html: string }} EmailContent */

const T = {
  greet: (/** @type {string} */ n) => `Hi ${n},`,
  ignore: "If you didn't ask for this, you can ignore this email.",
  otpSubject: (/** @type {string} */ c) => `${c} is your The Coding Science login code`,
  otpBody: 'Your login code is', otpExpiry: 'It expires in 10 minutes.',
  resetSubject: 'Reset your The Coding Science password', resetCta: 'Reset password', resetExpiry: 'The link is valid for 1 hour.',
  receiptSubject: (/** @type {string} */ t) => `You're enrolled: ${t}`,
  receiptBody: (/** @type {string} */ amount, /** @type {string} */ t, /** @type {number} */ id) => `We received ${amount} for ${t} (order #${id}). Your courses are ready.`,
  startCta: 'Start learning',
  grantedSubject: (/** @type {string} */ t) => `You now have access to ${t}`,
  grantedBody: (/** @type {string} */ t) => `An admin gave you access to ${t}.`,
  rejectedSubject: (/** @type {number} */ id) => `We couldn't confirm your payment for order #${id}`,
  rejectedBody: (/** @type {string} */ utr) => `We couldn't match the UPI reference ${utr} with our bank statement.`,
  rejectedNote: 'Note from our team:', rejectedCta: 'Check and resubmit',
  appSubject: (/** @type {string} */ t) => `We received your application: ${t}`,
  appBody: (/** @type {string} */ t) => `Thanks for applying for ${t}. Our team reviews every application and will reply by email.`,
  newsSubject: 'Confirm your subscription to The Coding Science', newsBody: 'Please confirm your subscription.', newsCta: 'Confirm subscription',
  classSubject: (/** @type {string} */ c, /** @type {string} */ time) => `Class at ${time}: ${c}`,
  classBody: (/** @type {string} */ title, /** @type {string} */ c, /** @type {string} */ time) => `Your live class "${title}" for ${c} starts at ${time} IST. The join button opens in your dashboard 15 minutes before.`,
  classCta: 'Open my dashboard',
};

/** @param {{ name: string, code: string }} p @returns {EmailContent} */
export function otpEmail({ name, code }) {
  const t = T;
  return {
    subject: t.otpSubject(code),
    text: `${t.greet(name)}\n\n${t.otpBody} ${code}. ${t.otpExpiry}\n\n${t.ignore}`,
    html: wrap(`<p>${esc(t.greet(name))}</p><p>${t.otpBody}</p><p style="font-size:32px;font-weight:700;letter-spacing:6px">${esc(code)}</p><p>${t.otpExpiry} ${t.ignore}</p>`),
  };
}

/** @param {{ name: string, link: string }} p @returns {EmailContent} */
export function resetEmail({ name, link }) {
  const t = T;
  return {
    subject: t.resetSubject,
    text: `${t.greet(name)}\n\n${t.resetCta}: ${link}\n${t.resetExpiry}\n\n${t.ignore}`,
    html: wrap(`<p>${esc(t.greet(name))}</p>${button(link, t.resetCta)}<p>${t.resetExpiry} ${t.ignore}</p>`),
  };
}

/** @param {{ name: string, title: string, amountPaise: number, orderId: number, link: string }} p @returns {EmailContent} */
export function receiptEmail({ name, title, amountPaise, orderId, link }) {
  const t = T;
  const body = t.receiptBody(formatINR(amountPaise), title, orderId);
  return {
    subject: t.receiptSubject(title),
    text: `${t.greet(name)}\n\n${body}\n${t.startCta}: ${link}`,
    html: wrap(`<p>${esc(t.greet(name))}</p><p>${esc(body)}</p>${button(link, t.startCta)}`),
  };
}

/** @param {{ name: string, title: string, link: string }} p @returns {EmailContent} */
export function enrollmentGrantedEmail({ name, title, link }) {
  const t = T;
  return {
    subject: t.grantedSubject(title),
    text: `${t.greet(name)}\n\n${t.grantedBody(title)}\n${t.startCta}: ${link}`,
    html: wrap(`<p>${esc(t.greet(name))}</p><p>${esc(t.grantedBody(title))}</p>${button(link, t.startCta)}`),
  };
}

/** @param {{ name: string, orderId: number, utr: string, note?: string | null, link: string }} p @returns {EmailContent} */
export function paymentRejectedEmail({ name, orderId, utr, note, link }) {
  const t = T;
  return {
    subject: t.rejectedSubject(orderId),
    text: `${t.greet(name)}\n\n${t.rejectedBody(utr)}${note ? `\n${t.rejectedNote} ${note}` : ''}\n${t.rejectedCta}: ${link}`,
    html: wrap(`<p>${esc(t.greet(name))}</p><p>${esc(t.rejectedBody(utr))}</p>${note ? `<p><strong>${t.rejectedNote}</strong> ${esc(note)}</p>` : ''}${button(link, t.rejectedCta)}`),
  };
}

/** @param {{ name: string, title: string }} p @returns {EmailContent} */
export function applicationReceivedEmail({ name, title }) {
  const t = T;
  return {
    subject: t.appSubject(title),
    text: `${t.greet(name)}\n\n${t.appBody(title)}`,
    html: wrap(`<p>${esc(t.greet(name))}</p><p>${esc(t.appBody(title))}</p>`),
  };
}

/** @param {{ link: string }} p @returns {EmailContent} */
export function newsletterConfirmEmail({ link }) {
  const t = T;
  return {
    subject: t.newsSubject,
    text: `${t.newsBody}\n${link}\n\n${t.ignore}`,
    html: wrap(`<p>${t.newsBody}</p>${button(link, t.newsCta)}<p style="color:#64748b">${t.ignore}</p>`),
  };
}

/** Internal alert to the admin inbox (English only). @param {{ title: string, lines: string[], link: string }} p @returns {EmailContent} */
export function adminAlertEmail({ title, lines, link }) {
  return {
    subject: `[TCS admin] ${title}`,
    text: `${title}\n\n${lines.join('\n')}\n\n${link}`,
    html: wrap(`<p><strong>${esc(title)}</strong></p>${lines.map((x) => `<p style="margin:4px 0">${esc(x)}</p>`).join('')}${button(link, 'Open in admin')}`),
  };
}

/** @param {{ name: string, course: string, title: string, startsAt: string | Date, link: string }} p @returns {EmailContent} */
export function classReminderEmail({ name, course, title, startsAt, link }) {
  const t = T;
  const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(startsAt));
  const body = t.classBody(title, course, time);
  return {
    subject: t.classSubject(course, time),
    text: `${t.greet(name)}\n\n${body}\n${t.classCta}: ${link}`,
    html: wrap(`<p>${esc(t.greet(name))}</p><p>${esc(body)}</p>${button(link, t.classCta)}`),
  };
}
