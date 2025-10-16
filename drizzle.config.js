require('dotenv').config();

// Helper to ensure SSL mode is in the connection string
// Use 'no-verify' to accept self-signed certs (common in managed DBs like Aiven)
function ensureSSL(url) {
    if (!url) return url;
    const urlObj = new URL(url);
    // If sslmode is not present, add no-verify (requires SSL but doesn't verify cert)
    if (!urlObj.searchParams.has('sslmode') && !urlObj.searchParams.has('ssl')) {
        urlObj.searchParams.set('sslmode', 'no-verify');
    }
    return urlObj.toString();
} const dbUrl = ensureSSL(process.env.DATABASE_URL || process.env.DB_URL);
console.log('DB_URL (with SSL):', dbUrl);

// CommonJS config for drizzle-kit
// module.exports = {
//     out: './drizzle',
//     schema: ['src/drizzle/schema.ts'],
//     dialect: 'postgresql',
//     dbCredentials: {
//         url: dbUrl,
//     },
//     driver: 'pg',
//     verbose: true,
//     strict: true,
// }

import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
    out: './drizzle',
    schema: ['./src/drizzle/schema.ts'],
    dialect: 'postgresql',
    dbCredentials: {
        url: dbUrl
    },
    verbose: true,
    strict: true
});
