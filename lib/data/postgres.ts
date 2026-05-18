import { sql } from '@vercel/postgres';

export type RevenueData = {
  month: string;
  revenue: number;
};

export type UserData = {
  id: string;
  name: string;
  email: string;
  signupDate: string;
  status: string;
};

// Dummy data for fallback
const dummyRevenue: RevenueData[] = [
  { month: 'Jan', revenue: 1500 },
  { month: 'Feb', revenue: 2300 },
  { month: 'Mar', revenue: 3200 },
  { month: 'Apr', revenue: 2800 },
  { month: 'May', revenue: 4100 },
  { month: 'Jun', revenue: 3800 },
];

const dummyUsers: UserData[] = [
  { id: '1', name: 'Alice Smith', email: 'alice@example.com', signupDate: '2026-01-15', status: 'Active' },
  { id: '2', name: 'Bob Johnson', email: 'bob@example.com', signupDate: '2026-02-20', status: 'Active' },
  { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', signupDate: '2026-03-10', status: 'Inactive' },
  { id: '4', name: 'Diana Prince', email: 'diana@example.com', signupDate: '2026-04-05', status: 'Active' },
  { id: '5', name: 'Evan Wright', email: 'evan@example.com', signupDate: '2026-05-01', status: 'Active' },
];

function formatSignupDate(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return value;
}

export async function fetchRevenueData(): Promise<RevenueData[]> {
  try {
    // Only attempt to query if POSTGRES_URL is configured
    if (!process.env.POSTGRES_URL) {
      console.warn('POSTGRES_URL is not set. Using dummy revenue data.');
      return dummyRevenue;
    }

    const data = await sql<RevenueData>`
      SELECT month, revenue
      FROM revenue
      ORDER BY id ASC
      LIMIT 6
    `;
    
    return data.rows;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('does not exist')) {
      console.error(
        'Database tables are missing. Run `npm run db:seed` after setting POSTGRES_URL in .env.local.',
      );
    } else {
      console.error('Database Error:', error);
    }
    return dummyRevenue;
  }
}

export async function fetchRecentUsers(): Promise<UserData[]> {
  try {
    if (!process.env.POSTGRES_URL) {
      console.warn('POSTGRES_URL is not set. Using dummy user data.');
      return dummyUsers;
    }

    const data = await sql<Omit<UserData, 'signupDate'> & { signupDate: Date | string }>`
      SELECT id, name, email, "signupDate", status
      FROM users
      ORDER BY "signupDate" DESC
      LIMIT 5
    `;

    return data.rows.map((row) => ({
      ...row,
      signupDate: formatSignupDate(row.signupDate),
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('does not exist')) {
      console.error(
        'Database tables are missing. Run `npm run db:seed` after setting POSTGRES_URL in .env.local.',
      );
    } else {
      console.error('Database Error:', error);
    }
    return dummyUsers;
  }
}
