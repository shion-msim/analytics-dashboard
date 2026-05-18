export type ClarityData = {
  date: string;
  sessions: number;
  deadClicks: number;
  rageClicks: number;
};

const CLARITY_API_URL =
  'https://www.clarity.ms/export-data/api/v1/project-live-insights';

/** API allows 1–3 days (last 24 / 48 / 72 hours). Default matches dashboard KPI window. */
const DEFAULT_NUM_OF_DAYS = 3;

/** Cache responses to respect the 10 requests/project/day quota. */
const CACHE_REVALIDATE_SECONDS = 14_400; // 4 hours

type ClarityInsightRow = Record<string, string | number>;

type ClarityApiMetric = {
  metricName: string;
  information: ClarityInsightRow[];
};

const dummyClarityData: ClarityData[] = [
  { date: 'Last 72h', sessions: 1680, deadClicks: 58, rageClicks: 22 },
];

function normalizeMetricName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseCount(value: string | number | undefined): number {
  if (value === undefined || value === null || value === '') {
    return 0;
  }
  const parsed = typeof value === 'number' ? value : Number.parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
}

function sumInsightField(
  rows: ClarityInsightRow[],
  fieldNames: string[],
): number {
  return rows.reduce((total, row) => {
    for (const field of fieldNames) {
      if (field in row) {
        return total + parseCount(row[field]);
      }
    }
    return total;
  }, 0);
}

function extractMetricTotals(metrics: ClarityApiMetric[]): {
  sessions: number;
  deadClicks: number;
  rageClicks: number;
} {
  let sessions = 0;
  let deadClicks = 0;
  let rageClicks = 0;

  for (const metric of metrics) {
    const name = normalizeMetricName(metric.metricName);
    const rows = metric.information ?? [];

    if (name === 'traffic') {
      sessions = sumInsightField(rows, ['totalSessionCount', 'sessionsCount']);
    } else if (name.includes('deadclick')) {
      deadClicks = sumInsightField(rows, ['subTotal', 'deadClickCount', 'sessionsCount']);
    } else if (name.includes('rageclick')) {
      rageClicks = sumInsightField(rows, ['subTotal', 'rageClickCount', 'sessionsCount']);
    }
  }

  return { sessions, deadClicks, rageClicks };
}

function periodLabel(numOfDays: number): string {
  if (numOfDays === 1) return 'Last 24h';
  if (numOfDays === 2) return 'Last 48h';
  return 'Last 72h';
}

async function fetchClarityInsights(
  token: string,
  numOfDays: number,
): Promise<ClarityApiMetric[]> {
  const url = new URL(CLARITY_API_URL);
  url.searchParams.set('numOfDays', String(numOfDays));

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    next: { revalidate: CACHE_REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    const body = await response.text();
    if (response.status === 429) {
      throw new Error(
        'Clarity API daily limit reached (10 requests/project/day). Try again tomorrow.',
      );
    }
    throw new Error(`Clarity API ${response.status}: ${body || response.statusText}`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('Clarity API returned an unexpected response shape.');
  }

  return data as ClarityApiMetric[];
}

export async function fetchClarityData(): Promise<ClarityData[]> {
  const token = process.env.CLARITY_API_KEY;

  if (!token) {
    console.warn('CLARITY_API_KEY is not set. Using dummy Clarity data.');
    return dummyClarityData;
  }

  try {
    const metrics = await fetchClarityInsights(token, DEFAULT_NUM_OF_DAYS);
    const totals = extractMetricTotals(metrics);

    return [
      {
        date: periodLabel(DEFAULT_NUM_OF_DAYS),
        ...totals,
      },
    ];
  } catch (error) {
    console.error('Clarity API Error:', error);
    return dummyClarityData;
  }
}
