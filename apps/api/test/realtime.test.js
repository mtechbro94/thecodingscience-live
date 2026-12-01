import { createServer } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Server } from 'socket.io';
import { io as connect } from 'socket.io-client';
import { app, closeAll, db, resetAll, signIn } from './helpers.js';
import { pgPool } from '../src/db/pool.js';
import { attachRealtime } from '../src/realtime.js';

/** @type {import('node:http').Server} */
let server;
/** @type {Server} */
let io;
/** @type {() => void} */
let detach;
let url = '';
/** @type {import('socket.io-client').Socket[]} */
const sockets = [];

beforeAll(async () => {
  server = createServer(app);
  io = new Server(server);
  detach = attachRealtime(io, { db, pool: pgPool });
  await new Promise((r) => server.listen(0, () => r(undefined)));
  url = `http://localhost:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}`;
});
afterAll(async () => {
  for (const s of sockets) s.close();
  detach();
  io.close();
  await closeAll();
});
beforeEach(resetAll);

/** Open a socket carrying the agent's session cookie. @param {any} agent */
async function socketFor(agent) {
  const cookie = agent.jar.getCookie('tcs.sid', { domain: '127.0.0.1', path: '/', script: false, secure: false })
    ?? agent.jar.getCookies({ domain: '127.0.0.1', path: '/', script: false, secure: false }).find((/** @type {any} */ c) => c.name === 'tcs.sid');
  const s = connect(url, { transports: ['websocket'], extraHeaders: { cookie: cookie ? `tcs.sid=${cookie.value}` : '' }, reconnection: false });
  sockets.push(s);
  await new Promise((resolve, reject) => { s.once('ready', resolve); s.once('connect_error', reject); });
  return s;
}

/** @param {import('socket.io-client').Socket} s @param {string} name */
const next = (s, name) => new Promise((resolve) => s.once(name, resolve));

describe('realtime', () => {
  it('rejects sockets without a session', async () => {
    const s = connect(url, { transports: ['websocket'], reconnection: false });
    sockets.push(s);
    const err = await new Promise((resolve) => s.once('connect_error', resolve));
    expect(/** @type {Error} */ (err).message).toBe('unauthenticated');
  });

  it('pushes notifications to the user, course events to the course room and queue events to admins', async () => {
    const [course] = await db('courses').insert({ slug: 'py', title: 'Python', price_paise: 500000, status: 'published' }).returning('id');
    const admin = await signIn('admin', 'admin@x.com');
    const trainer = await signIn('trainer', 't@x.com');
    await db('courses').where({ id: course.id }).update({ trainer_id: trainer.userId });
    const stu = await signIn('student', 'stu@gmail.com');

    const adminSock = await socketFor(admin.agent);
    const stuSock = await socketFor(stu.agent);

    // Student submits a UTR → admins see it live.
    const order = await stu.post('/checkout/orders', { itemType: 'course', slug: 'py', method: 'upi' });
    const submitted = next(adminSock, 'upi.submitted');
    await stu.post(`/checkout/orders/${order.body.data.orderId}/upi`, { utr: '123456789012' });
    expect(await submitted).toMatchObject({ orderId: order.body.data.orderId, utr: '123456789012' });

    // Admin verifies → the student hears payment.verified and joins the course room.
    const verified = next(stuSock, 'payment.verified');
    const notified = next(stuSock, 'notification.new');
    const payment = await db('payments').where({ order_id: order.body.data.orderId }).first('id');
    await admin.patch(`/admin/payments/${payment.id}`, { action: 'verify' });
    expect(await verified).toMatchObject({ orderId: order.body.data.orderId });
    expect(await notified).toMatchObject({ type: 'payment.verified' });

    const recording = next(stuSock, 'course.recording.added');
    await trainer.post(`/trainer/courses/${course.id}/recordings`, { title: 'Intro', url: 'https://youtu.be/a' });
    expect(await recording).toMatchObject({ courseId: course.id, recording: { title: 'Intro' } });
  });
});
