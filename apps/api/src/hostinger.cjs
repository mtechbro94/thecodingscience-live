// Entry file for Hostinger. Its LiteSpeed launcher loads the entry with require(), which Node refuses for an
// ES module that uses top-level await, so this CommonJS file loads the real server with import() instead.
import('./hostinger.js').catch((err) => {
  console.error(err);
  process.exit(1);
});
