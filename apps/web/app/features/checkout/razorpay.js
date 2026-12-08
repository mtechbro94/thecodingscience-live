const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

/** Load Razorpay Checkout once. */
function loadScript() {
  if (/** @type {any} */ (window).Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.onload = () => resolve(undefined);
    s.onerror = () => reject(new Error('Could not load Razorpay. Check your connection and try again.'));
    document.body.appendChild(s);
  });
}

/**
 * Open Razorpay Checkout. Resolves with the payment ids on success, rejects if the student
 * closes the window or the payment fails.
 * @param {{ keyId: string, orderId: string, amount: number, currency: string, name: string, description: string, prefill: object }} opts
 * @returns {Promise<{ razorpay_order_id: string, razorpay_payment_id: string, razorpay_signature: string }>}
 */
export async function openRazorpay(opts) {
  await loadScript();
  return new Promise((resolve, reject) => {
    const rzp = new (/** @type {any} */ (window).Razorpay)({
      key: opts.keyId,
      order_id: opts.orderId,
      amount: opts.amount,
      currency: opts.currency,
      name: opts.name,
      description: opts.description,
      prefill: opts.prefill,
      theme: { color: '#111111' },
      handler: resolve,
      modal: { ondismiss: () => reject(Object.assign(new Error('Payment cancelled'), { dismissed: true })) },
    });
    rzp.on('payment.failed', (/** @type {any} */ e) => reject(new Error(e?.error?.description ?? 'Payment failed')));
    rzp.open();
  });
}
