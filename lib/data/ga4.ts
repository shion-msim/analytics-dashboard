import { BetaAnalyticsDataClient } from '@google-analytics/data';

const propertyId = process.env.GA4_PROPERTY_ID;

const analyticsDataClient = new BetaAnalyticsDataClient({
  credentials: {
    client_email: process.env.GA4_CLIENT_EMAIL,
    private_key: process.env.GA4_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
});

export type GAData = {
  date: string;
  pageViews: number;
  activeUsers: number;
};

// Dummy data for fallback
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
  try {
    if (!propertyId || !process.env.GA4_CLIENT_EMAIL || !process.env.GA4_PRIVATE_KEY) {
      console.warn('GA4 credentials are not fully set. Using dummy data.');
      return dummyGAData;
    }

    const [response] = await analyticsDataClient.runReport({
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
          desc: false, // ASC
        },
      ],
    });

    const formattedData: GAData[] = (response.rows || []).map(row => {
      // Format date from YYYYMMDD to YYYY-MM-DD
      const rawDate = row.dimensionValues?.[0]?.value || '';
      const date = rawDate.length === 8 
        ? `${rawDate.substring(0, 4)}-${rawDate.substring(4, 6)}-${rawDate.substring(6, 8)}`
        : rawDate;

      return {
        date,
        pageViews: parseInt(row.metricValues?.[0]?.value || '0', 10),
        activeUsers: parseInt(row.metricValues?.[1]?.value || '0', 10),
      };
    });

    return formattedData;
  } catch (error) {
    console.error('GA4 API Error:', error);
    return dummyGAData;
  }
}
