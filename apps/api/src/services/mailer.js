import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

/**
 * @typedef {{ to: string, subject: string, text: string, html?: string }} Mail
 * @typedef {{ send: (mail: Mail) => Promise<void> }} Mailer
 */

/**
 * SMTP mailer (Mailpit locally; any SMTP provider in production via SMTP_USER/SMTP_PASS).
 * In the app it sits behind the pg-boss queue (services/queue.js), which retries failures.
 * @returns {Mailer}
 */
export function smtpMailer() {
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465,
    ...(env.SMTP_USER ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS ?? '' } } : {}),
  });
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
