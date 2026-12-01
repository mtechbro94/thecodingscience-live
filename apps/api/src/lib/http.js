/**
 * Wrap an async handler so rejections reach the error middleware. (Express 5 does this for
 * returned promises too; the wrapper keeps intent explicit and lets handlers just return data.)
 * @param {(req: import('express').Request, res: import('express').Response) => Promise<unknown>} fn
 * @returns {import('express').RequestHandler}
 */
export const handle = (fn) => async (req, res, next) => {
  try {
    const out = await fn(req, res);
    if (out !== undefined && !res.headersSent) res.json(out);
  } catch (err) {
    next(err);
  }
};

/**
 * Public, cacheable GETs (CDN + browser). @param {number} seconds
 * @returns {import('express').RequestHandler}
 */
export const cache = (seconds) => (_req, res, next) => {
  res.set('Cache-Control', `public, max-age=${Math.min(seconds, 60)}, s-maxage=${seconds}, stale-while-revalidate=${seconds * 5}`);
  next();
};
