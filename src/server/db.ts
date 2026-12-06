import pg from "pg";

// Next.js can reload server modules during development. Keep one pool per process.
const database = globalThis as typeof globalThis & { pssuqPool?: pg.Pool };

export function getPool(): pg.Pool {
  if (!database.pssuqPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("Configure DATABASE_URL para acessar o PostgreSQL.");
    const ca = process.env.DATABASE_CA_CERT;
    const config: pg.PoolConfig = { connectionString, connectionTimeoutMillis: 5000 };
    if (ca) {
      // pg merges URL SSL parameters over explicit TLS options. Use the provider's CA for both migrations and queries.
      const url = new URL(connectionString);
      for (const key of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey"]) url.searchParams.delete(key);
      config.connectionString = url.toString();
      config.ssl = { ca: ca.replace(/\\n/g, "\n"), rejectUnauthorized: true };
    }
    database.pssuqPool = new pg.Pool(config);
  }
  return database.pssuqPool;
}
