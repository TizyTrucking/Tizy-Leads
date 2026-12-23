import pg from 'pg';

// One pool per server process. Neon needs ?sslmode=require in DATABASE_URL.
const g = globalThis;
export const pool = g.__tlPool || (g.__tlPool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));
export const query = (text, params) => pool.query(text, params);
