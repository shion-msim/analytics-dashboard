export type ClarityData = {
  date: string;
  sessions: number;
  deadClicks: number;
  rageClicks: number;
};

// Dummy data for fallback
const dummyClarityData: ClarityData[] = [
  { date: '2026-05-01', sessions: 420, deadClicks: 12, rageClicks: 5 },
  { date: '2026-05-02', sessions: 480, deadClicks: 15, rageClicks: 3 },
  { date: '2026-05-03', sessions: 390, deadClicks: 8, rageClicks: 7 },
  { date: '2026-05-04', sessions: 510, deadClicks: 18, rageClicks: 4 },
  { date: '2026-05-05', sessions: 550, deadClicks: 20, rageClicks: 9 },
  { date: '2026-05-06', sessions: 530, deadClicks: 14, rageClicks: 6 },
  { date: '2026-05-07', sessions: 620, deadClicks: 22, rageClicks: 8 },
];

export async function fetchClarityData(): Promise<ClarityData[]> {
  try {
    const apiKey = process.env.CLARITY_API_KEY;
    const projectId = process.env.CLARITY_PROJECT_ID;

    if (!apiKey || !projectId) {
      console.warn('Clarity credentials are not set. Using dummy data.');
      return dummyClarityData;
    }

    // Example of how to call Microsoft Clarity API
    // The exact endpoint might vary based on the specific metrics needed.
    // Documentation: https://learn.microsoft.com/en-us/clarity/export-data/api-reference
    
    // For demonstration, we'll just return the dummy data since the 
    // exact query depends on what specific stats are configured.
    // 
    // const res = await fetch(`https://www.clarity.ms/export-api/api/projects/${projectId}/metrics`, {
    //   headers: {
    //     'Authorization': `Bearer ${apiKey}`,
    //     'Content-Type': 'application/json'
    //   }
    // });
    // const data = await res.json();
    
    return dummyClarityData;
  } catch (error) {
    console.error('Clarity API Error:', error);
    return dummyClarityData;
  }
}
