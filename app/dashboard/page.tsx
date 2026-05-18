import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchAnalyticsData } from "@/lib/data/ga4";
import { fetchClarityData } from "@/lib/data/clarity";
import { fetchRevenueData, fetchRecentUsers } from "@/lib/data/postgres";
import { DashboardCharts } from "@/components/DashboardCharts";
import { RecentUsersTable } from "@/components/RecentUsersTable";
import { Users, DollarSign, MousePointerClick, Activity } from "lucide-react";

export const metadata = {
  title: "Dashboard Overview | Analytics",
};

export default async function DashboardPage() {
  // Fetch data in parallel for better performance
  const [gaData, clarityData, revenueData, recentUsers] = await Promise.all([
    fetchAnalyticsData(),
    fetchClarityData(),
    fetchRevenueData(),
    fetchRecentUsers(),
  ]);

  // Calculate some KPIs
  const totalRevenue = revenueData.reduce((acc, curr) => acc + curr.revenue, 0);
  const latestGaData = gaData[gaData.length - 1];
  const totalRageClicks = clarityData.reduce((acc, curr) => acc + curr.rageClicks, 0);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users (Today)</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{latestGaData?.activeUsers || 0}</div>
            <p className="text-xs text-muted-foreground">
              +15.2% from yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Page Views (Today)</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{latestGaData?.pageViews?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">
              +8.1% from yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rage Clicks (72h)</CardTitle>
            <MousePointerClick className="h-4 w-4 text-muted-foreground text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRageClicks}</div>
            <p className="text-xs text-muted-foreground">
              Across all tracked sessions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <DashboardCharts gaData={gaData} clarityData={clarityData} revenueData={revenueData} />

      {/* Data Table */}
      <div>
        <h3 className="text-lg font-medium mt-8 mb-2">Recent Signups</h3>
        <RecentUsersTable users={recentUsers} />
      </div>
    </div>
  );
}
