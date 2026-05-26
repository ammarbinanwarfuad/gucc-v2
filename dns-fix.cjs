/* eslint-disable @typescript-eslint/no-require-imports */
// Injected via --require before Next.js starts.
// System DNS (127.0.0.1) cannot resolve MongoDB Atlas SRV records.
// Force Node.js to use public DNS servers globally for all lookups.
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
