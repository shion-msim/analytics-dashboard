import 'server-only';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

function getGa4Config() {
  const propertyId = process.env.GA4_PROPERTY_ID;
  const clientEmail = process.env.GA4_CLIENT_EMAIL;
  const privateKey = normalizePrivateKey(process.env.GA4_PRIVATE_KEY);

  return { propertyId, clientEmail, privateKey };
}

function normalizePrivateKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  return key.replace(/\\n/g, '\n').trim();
}

function getAnalyticsClient() {
  const { clientEmail, privateKey } = getGa4Config();

  return new BetaAnalyticsDataClient({
    credentials: {
      client_email: clientEmail,
      private_key: privateKey,
    },
  });
}

function logGa4Error(error: unknown) {
  const grpc = error as { code?: number; message?: string; details?: string };

  const message =
    (typeof grpc.message === 'string' && grpc.message) ||
    (typeof grpc.details === 'string' && grpc.details) ||
    (error instanceof Error ? error.message : undefined);

  if (
    grpc.code === 7 ||
    message?.includes('PERMISSION_DENIED') ||
    message?.includes('insufficient permissions')
  ) {
    console.error(
      'GA4 API Error: Service account lacks access to this property. In GA4 → Admin → Property access management, add',
      process.env.GA4_CLIENT_EMAIL,
      'with at least Viewer role, then retry.',
    );
    return;
  }

  if (message && !message.includes('undefined')) {
    console.error('GA4 API Error:', message);
    return;
  }

  console.error('GA4 API Error:', error);
}

export type GAData = {
  date: string;
  pageViews: number;
  activeUsers: number;
};

const dummyGAData: GAData[] = [
  { date: '2026-05-01', pageViews: 1200, activeUsers: 450 },
  { date: '2026-05-02', pageViews: 1350, activeUsers: 500 },
  { date: '2026-05-03', pageViews: 1100, activeUsers: 420 },
  { date: '2026-05-04', pageViews: 1400, activeUsers: 520 },
  { date: '2026-05-05', pageViews: 1600, activeUsers: 600 },
  { date: '2026-05-06', pageViews: 1550, activeUsers: 580 },
  { date: '2026-05-07', pageViews: 1800, activeUsers: 650 },
];

export async function fetchAnalyticsData(): Promise<GAData[]> {
  const { propertyId, clientEmail, privateKey } = getGa4Config();

  try {
    if (!propertyId || !clientEmail || !privateKey) {
      console.warn('GA4 credentials are not fully set. Using dummy data.');
      return dummyGAData;
    }

    if (!privateKey.includes('BEGIN PRIVATE KEY')) {
      console.warn(
        'GA4_PRIVATE_KEY looks invalid (missing PEM header). Using dummy data.',
      );
      return dummyGAData;
    }

    const [response] = await getAnalyticsClient().runReport({
      property: `properties/${propertyId}`,
      dateRanges: [
        {
          startDate: '7daysAgo',
          endDate: 'today',
        },
      ],
      dimensions: [
        {
          name: 'date',
        },
      ],
      metrics: [
        {
          name: 'screenPageViews',
        },
        {
          name: 'activeUsers',
        },
      ],
      orderBys: [
        {
          dimension: {
            dimensionName: 'date',
          },
          desc: false,
        },
      ],
    });

    const formattedData: GAData[] = (response.rows || []).map((row) => {
      const rawDate = row.dimensionValues?.[0]?.value || '';
      const date =
        rawDate.length === 8
          ? `${rawDate.substring(0, 4)}-${rawDate.substring(4, 6)}-${rawDate.substring(6, 8)}`
          : rawDate;

      return {
        date,
        pageViews: parseInt(row.metricValues?.[0]?.value || '0', 10),
        activeUsers: parseInt(row.metricValues?.[1]?.value || '0', 10),
      };
    });

    return formattedData.length > 0 ? formattedData : dummyGAData;
  } catch (error) {
    logGa4Error(error);
    return dummyGAData;
  }
}
