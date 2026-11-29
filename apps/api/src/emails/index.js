/** Transactional email content. Localised MJML templates replace these in the platform-services phase. */

const esc = (/** @type {string} */ s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const wrap = (/** @type {string} */ body) =>
  `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;padding:24px;color:#0f172a">${body}<p style="color:#64748b;font-size:12px;margin-top:32px">The Coding Science</p></div>`;

/** @param {{ name: string, code: string }} p */
export function otpEmail({ name, code }) {
  return {
    subject: `${code} is your The Coding Science login code`,
    text: `Hi ${name},\n\nYour login code is ${code}. It expires in 10 minutes.\n\nIf you didn't try to sign in, you can ignore this email.`,
    html: wrap(`<p>Hi ${esc(name)},</p><p>Your login code is</p><p style="font-size:32px;font-weight:700;letter-spacing:6px">${code}</p><p>It expires in 10 minutes. If you didn't try to sign in, you can ignore this email.</p>`),
  };
}

/** @param {{ name: string, link: string }} p */
export function resetEmail({ name, link }) {
  return {
    subject: 'Reset your The Coding Science password',
    text: `Hi ${name},\n\nReset your password here (valid for 1 hour):\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
    html: wrap(`<p>Hi ${esc(name)},</p><p><a href="${esc(link)}" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none">Reset password</a></p><p>The link is valid for 1 hour. If you didn't ask for this, you can ignore this email.</p>`),
  };
}
