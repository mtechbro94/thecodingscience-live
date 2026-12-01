import { afterAll, describe, expect, it } from 'vitest';
import { applicationReceivedEmail, otpEmail, paymentRejectedEmail, receiptEmail } from '../src/emails/index.js';
import { memoryMailer } from '../src/services/mailer.js';
import { startQueue } from '../src/services/queue.js';
import { databaseUrl } from '../src/config/env.js';
import { closeAll } from './helpers.js';

afterAll(closeAll);

describe('email templates', () => {
  it('localises to Hindi and falls back to English', () => {
    expect(otpEmail({ name: 'Asha', code: '123456', locale: 'hi' }).subject).toBe('123456 आपका The Coding Science लॉगिन कोड है');
    expect(otpEmail({ name: 'Asha', code: '123456', locale: 'fr' }).subject).toBe('123456 is your The Coding Science login code');
  });

  it('formats money and escapes user input in HTML', () => {
    const r = receiptEmail({ name: '<b>Ravi</b>', title: 'Python', amountPaise: 449910, orderId: 7, link: 'https://x.test/dashboard' });
    expect(r.text).toContain('₹4,499.10');
    expect(r.html).toContain('&#60;b&#62;Ravi');
    expect(r.html).not.toContain('<b>Ravi</b>');
    expect(paymentRejectedEmail({ name: 'R', orderId: 3, utr: 'ABC123456789', note: 'Amount differs', link: 'https://x.test' }).text).toContain('Amount differs');
    expect(applicationReceivedEmail({ name: 'R', title: 'Web intern' }).subject).toContain('Web intern');
  });
});

describe('email queue (pg-boss)', () => {
  it('delivers queued mail through the worker', async () => {
    const inner = memoryMailer();
    const queue = await startQueue({ connectionString: databaseUrl, mailer: inner, work: true });
    try {
      await queue.mailer.send({ to: 'q@example.com', subject: 'Queued', text: 'hello' });
      const deadline = Date.now() + 15_000;
      while (!inner.sent.length && Date.now() < deadline) await new Promise((r) => setTimeout(r, 200));
      expect(inner.sent[0]).toMatchObject({ to: 'q@example.com', subject: 'Queued' });
    } finally {
      await queue.stop();
    }
  }, 20_000);
});
