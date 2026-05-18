"use client";

import type { ReactElement } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { GAData } from "@/lib/data/ga4";
import { ClarityData } from "@/lib/data/clarity";
import { RevenueData } from "@/lib/data/postgres";

interface DashboardChartsProps {
  gaData: GAData[];
  clarityData: ClarityData[];
  revenueData: RevenueData[];
}

const CHART_HEIGHT = 300;

function ChartContainer({ children }: { children: ReactElement }) {
  return (
    <div className="h-[300px] w-full min-w-0">
      <ResponsiveContainer width="100%" height={CHART_HEIGHT} minWidth={0}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export function DashboardCharts({ gaData, clarityData, revenueData }: DashboardChartsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 mt-4">
      <Card className="col-span-2 lg:col-span-1">
        <CardHeader>
          <CardTitle>Page Views & Active Users</CardTitle>
          <CardDescription>Last 7 days (Google Analytics)</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer>
            <AreaChart data={gaData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{fontSize: 12}} />
              <YAxis tick={{fontSize: 12}} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="pageViews" name="Page Views" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPv)" />
              <Area type="monotone" dataKey="activeUsers" name="Active Users" stroke="#10b981" fillOpacity={1} fill="url(#colorUv)" />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="col-span-2 lg:col-span-1">
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
          <CardDescription>Monthly revenue (Vercel Postgres)</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer>
            <BarChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{fontSize: 12}} />
              <YAxis tick={{fontSize: 12}} />
              <Tooltip />
              <Bar dataKey="revenue" name="Revenue ($)" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>User Friction Metrics</CardTitle>
          <CardDescription>Last 72 hours — rage & dead clicks (Microsoft Clarity)</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer>
            <BarChart data={clarityData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{fontSize: 12}} />
              <YAxis tick={{fontSize: 12}} />
              <Tooltip />
              <Legend />
              <Bar dataKey="rageClicks" name="Rage Clicks" fill="#ef4444" stackId="a" />
              <Bar dataKey="deadClicks" name="Dead Clicks" fill="#f59e0b" stackId="a" />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
