import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

/**
 * @typedef {{ to: string, subject: string, text: string, html?: string }} Mail
 * @typedef {{ send: (mail: Mail) => Promise<void> }} Mailer
 */

/**
 * SMTP mailer (Mailpit locally, Resend/SES SMTP in production). Sending moves onto the
 * pg-boss queue with retries in the platform-services phase; the interface stays the same.
 * @returns {Mailer}
 */
export function smtpMailer() {
  const transport = nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465 });
  return {
    async send(mail) {
      await transport.sendMail({ from: env.MAIL_FROM, ...mail });
      logger.debug({ to: mail.to, subject: mail.subject }, 'mail sent');
    },
  };
}

/** Collects mail in memory (tests). @returns {Mailer & { sent: Mail[] }} */
export function memoryMailer() {
  /** @type {Mail[]} */
  const sent = [];
  return { sent, async send(mail) { sent.push(mail); } };
}
