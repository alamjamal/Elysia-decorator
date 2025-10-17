const { Client } = require('pg');
require('dotenv').config();

const url = process.env.DATABASE_URL || process.env.DB_URL;

if (!url) {
    console.error('❌ DATABASE_URL or DB_URL environment variable is required');
    process.exit(1);
}

(async () => {
    const client = new Client({
        connectionString: url,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('✅ Connected to database');
        console.log('');
        console.log('⚠️  WARNING: This will drop existing tables!');
        console.log('📋 Tables to be dropped:');
        console.log('   - myusers');
        console.log('   - otp_codes');
        console.log('   - uploads (if exists)');
        console.log('');

        // Drop tables in correct order (child tables first)
        console.log('🗑️  Dropping uploads table...');
        await client.query('DROP TABLE IF EXISTS "uploads" CASCADE;');

        console.log('🗑️  Dropping otp_codes table...');
        await client.query('DROP TABLE IF EXISTS "otp_codes" CASCADE;');

        console.log('🗑️  Dropping myusers table...');
        await client.query('DROP TABLE IF EXISTS "myusers" CASCADE;');

        console.log('🗑️  Dropping migration tracking tables...');
        await client.query('DROP SCHEMA IF EXISTS drizzle CASCADE;');

        console.log('');
        console.log('✅ All tables dropped successfully!');
        console.log('');
        console.log('💡 Next step: Run migrations to recreate tables');
        console.log('   bun run db:migrate');

    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exitCode = 1;
    } finally {
        await client.end();
        console.log('👋 Database connection closed');
    }
})();
