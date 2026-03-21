import dns from "dns";

// Fix: system DNS is 127.0.0.1 (local resolver/VPN) which cannot resolve
// MongoDB Atlas SRV records, causing querySrv ECONNREFUSED.
// Override to use public DNS servers before any connection is attempted.
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
