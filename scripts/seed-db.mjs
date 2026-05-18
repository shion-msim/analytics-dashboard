import { sql } from '@vercel/postgres';

async function seed() {
  if (!process.env.POSTGRES_URL) {
    console.error('POSTGRES_URL is not set. Run with: node --env-file=.env.local scripts/seed-db.mjs');
    process.exit(1);
  }

  await sql`
    CREATE TABLE IF NOT EXISTS revenue (
      id SERIAL PRIMARY KEY,
      month VARCHAR(10) NOT NULL,
      revenue INTEGER NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      "signupDate" DATE NOT NULL,
      status VARCHAR(50) NOT NULL
    )
  `;

  const revenueCount = await sql`SELECT COUNT(*)::int AS count FROM revenue`;
  if (revenueCount.rows[0].count === 0) {
    await sql`
      INSERT INTO revenue (month, revenue) VALUES
        ('Jan', 1500),
        ('Feb', 2300),
        ('Mar', 3200),
        ('Apr', 2800),
        ('May', 4100),
        ('Jun', 3800)
    `;
    console.log('Inserted revenue seed data.');
  } else {
    console.log('Revenue table already has data, skipping insert.');
  }

  const usersCount = await sql`SELECT COUNT(*)::int AS count FROM users`;
  if (usersCount.rows[0].count === 0) {
    await sql`
      INSERT INTO users (id, name, email, "signupDate", status) VALUES
        ('1', 'Alice Smith', 'alice@example.com', '2026-01-15', 'Active'),
        ('2', 'Bob Johnson', 'bob@example.com', '2026-02-20', 'Active'),
        ('3', 'Charlie Brown', 'charlie@example.com', '2026-03-10', 'Inactive'),
        ('4', 'Diana Prince', 'diana@example.com', '2026-04-05', 'Active'),
        ('5', 'Evan Wright', 'evan@example.com', '2026-05-01', 'Active')
    `;
    console.log('Inserted users seed data.');
  } else {
    console.log('Users table already has data, skipping insert.');
  }

  console.log('Database seed complete.');
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
