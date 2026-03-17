#!/usr/bin/env node
/**
 * Exports cookies from a running Chrome/Chromium instance exposing the Chrome DevTools Protocol
 * using the Network.getAllCookies() endpoint.
 *
 * Requirements:
 * - Start Chrome with remote debugging enabled, e.g.:
 *     /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222
 * - Install dependencies: npm install
 *
 * Output:
 * - JSON array of cookies with fields: name, value, domain, path, expires, httpOnly, secure, sameSite
 */

const CRI = require('chrome-remote-interface')
  ;

function parseArgs() {
  const raw = process.argv.slice(2);
  const opts = {
    host: 'localhost',
    port: 9222,
    all: true, // default to exporting all cookies
  };

  raw.forEach((arg) => {
    if (arg.startsWith('--host=')) {
      opts.host = arg.split('=')[1];
    } else if (arg.startsWith('--port=')) {
      opts.port = parseInt(arg.split('=')[1], 10);
    } else if (arg === '--all') {
      opts.all = true;
    } else if (arg === '--current') {
      opts.all = false;
    } else if (arg.startsWith('--output=')) {
      opts.output = arg.split('=')[1]; // reserved for future, not used now
    }
  });

  return opts;
}

async function exportCookies(opts) {
  let client;
  try {
    client = await CRI({ host: opts.host, port: opts.port });
  } catch (e) {
    console.error('Failed to connect to Chrome remote debugging port:', e.message || e);
    process.exit(2);
  }

  try {
    // Enable network domain to access cookies
    await client.Network.enable();

    // Depending on the needs, you can fetch all cookies or cookies for the current page
    // Here we fetch all cookies available in the browser
    const res = await client.Network.getAllCookies();
    const cookies = Array.isArray(res.cookies) ? res.cookies : [];

    // Normalize/transform if needed to align with user's target schema
    const output = cookies.map((c) => {
      // expires is a timestamp in seconds since epoch in CDP cookies; keep as-is
      return {
        name: c.name,
        value: c.value,
        domain: c.domain,
        path: c.path,
        expires: c.expires,
        httpOnly: !!c.httpOnly,
        secure: !!c.secure,
        sameSite: c.sameSite,
      };
    });

    // Pretty-print to stdout
    console.log(JSON.stringify(output, null, 2));
  } catch (err) {
    console.error('Error while exporting cookies:', err && err.message ? err.message : err);
    process.exit(3);
  } finally {
    try {
      if (client) await client.close();
    } catch (e) {
      // ignore close errors
    }
  }
}

function main() {
  const opts = parseArgs();
  exportCookies(opts);
}

main();
