'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { Header } from '@/components/layout/header';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

export default function AnalyticsPage() {
  const [days, setDays] = useState(30);

  const { data: growthData } = useQuery({
    queryKey: ['user-growth', days],
    queryFn: () => analyticsApi.getUserGrowth(days) as Promise<{ data: Array<{ date: string; newUsers: number; activeUsers: number }> }>,
  });

  const { data: revenueData } = useQuery({
    queryKey: ['revenue', days],
    queryFn: () => analyticsApi.getRevenue(days) as Promise<{ data: Array<{ date: string; revenue: number; transactionCount: number }> }>,
  });

  const growth = (growthData as { data: Array<{ date: string; newUsers: number; activeUsers: number }> } | undefined)?.data ?? [];
  const revenue = (revenueData as { data: Array<{ date: string; revenue: number; transactionCount: number }> } | undefined)?.data ?? [];

  const totalRevenue = revenue.reduce((sum, d) => sum + d.revenue, 0);
  const totalNewUsers = growth.reduce((sum, d) => sum + d.newUsers, 0);

  return (
    <div className="flex flex-col h-full">
      <Header title="Analytics" />

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Period selector */}
        <div className="flex gap-2">
          {[7, 14, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                days === d
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border hover:bg-accent'
              }`}
            >
              {d} days
            </button>
          ))}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">New Users ({days}d)</p>
            <p className="text-2xl font-bold mt-1">{totalNewUsers.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">Revenue ({days}d)</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(totalRevenue)}</p>
          </div>
        </div>

        {/* User growth */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={growth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="newUsers" stroke="hsl(var(--primary))" strokeWidth={2} name="New Users" dot={false} />
              <Line type="monotone" dataKey="activeUsers" stroke="#10b981" strokeWidth={2} name="Active Users" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold mb-4">Daily Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
