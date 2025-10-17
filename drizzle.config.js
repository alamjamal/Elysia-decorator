import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// Helper to ensure SSL mode is in the connection string
function ensureSSL(url) {
    if (!url) return url;
    const urlObj = new URL(url);
    if (!urlObj.searchParams.has('sslmode') && !urlObj.searchParams.has('ssl')) {
        urlObj.searchParams.set('sslmode', 'no-verify');
    }
    return urlObj.toString();
}

const dbUrl = ensureSSL(process.env.DATABASE_URL || process.env.DB_URL);
const outDir = process.env.DRIZZLE_OUT || './drizzle';

export default defineConfig({
    out: outDir,
    // schema: './src/modules/**/*.table.ts',
    schema: './src/db/schema.ts',
    dialect: 'postgresql',
    dbCredentials: {
        url: dbUrl
    },
    verbose: true,
    strict: false
});
