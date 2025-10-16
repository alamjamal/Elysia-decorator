const { Client } = require('pg');
const url = process.env.DATABASE_URL || process.env.DB_URL || 'postgres://postgres:postgres@localhost:5432/elysia_demo';

(async () => {
    const client = new Client({
        connectionString: url,
        ssl: url.includes('sslmode') ? { rejectUnauthorized: false } : undefined
    });

    try {
        await client.connect();
        console.log('Connected, creating tables...');

        await client.query(`
      CREATE TABLE IF NOT EXISTS myusers (
        id varchar PRIMARY KEY,
        name varchar(50),
        email varchar NOT NULL,
        password varchar NOT NULL,
        mobile varchar(15) NOT NULL,
        role varchar NOT NULL DEFAULT 'USER',
        is_verified boolean NOT NULL DEFAULT false,
        created_at timestamp NOT NULL DEFAULT now()
      );
    `);

        await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS myusers_email_unique_idx ON myusers (email);`);
        await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS myusers_mobile_unique_idx ON myusers (mobile);`);

        await client.query(`
      CREATE TABLE IF NOT EXISTS otp_codes (
        id varchar PRIMARY KEY,
        user_id varchar NOT NULL,
        otp varchar(6) NOT NULL,
        is_verified boolean NOT NULL DEFAULT false,
        created_at timestamp NOT NULL DEFAULT now(),
        expires_at timestamp NOT NULL
      );
    `);

        console.log('Tables created successfully.');
    } catch (err) {
        console.error('Migration error:', err);
        process.exitCode = 1;
    } finally {
        await client.end();
    }
})();
