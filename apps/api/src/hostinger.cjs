// Hostinger runs Node apps through LiteSpeed's lsnode.js, which require()s the entry file. require() can't
// load an ES module that uses top-level await (hostinger.js does), so this CommonJS file is the entry and
// loads the real server with import().
import('./hostinger.js').catch((err) => {
  console.error(err);
  process.exit(1);
});
