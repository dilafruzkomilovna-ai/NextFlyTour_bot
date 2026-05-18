'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, DollarSign, CreditCard, Bot, TrendingUp, TrendingDown } from 'lucide-react';
import { analyticsApi } from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { Header } from '@/components/layout/header';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  description?: string;
}

function StatCard({ title, value, icon, trend, description }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="rounded-lg bg-primary/10 p-2 text-primary">{icon}</div>
      </div>
      <p className="mt-4 text-3xl font-bold">{value}</p>
      {(trend !== undefined || description) && (
        <div className="mt-2 flex items-center gap-1 text-sm">
          {trend !== undefined && (
            <>
              {trend >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={trend >= 0 ? 'text-green-500' : 'text-red-500'}>
                {Math.abs(trend)}%
              </span>
            </>
          )}
          {description && <span className="text-muted-foreground">{description}</span>}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => analyticsApi.getDashboard() as Promise<{
      data: {
        totalUsers: number;
        activeUsers: number;
        newUsersToday: number;
        revenueThisMonth: number;
        activeSubscriptions: number;
        aiRequestsToday: number;
      };
    }>,
    refetchInterval: 60_000,
  });

  const { data: growthData } = useQuery({
    queryKey: ['user-growth', 30],
    queryFn: () => analyticsApi.getUserGrowth(30) as Promise<{
      data: Array<{ date: string; newUsers: number; activeUsers: number }>;
    }>,
  });

  const { data: revenueData } = useQuery({
    queryKey: ['revenue', 30],
    queryFn: () => analyticsApi.getRevenue(30) as Promise<{
      data: Array<{ date: string; revenue: number; transactionCount: number }>;
    }>,
  });

  const s = (stats as { data: typeof stats })?.data ?? (stats as { data: { totalUsers: number; activeUsers: number; newUsersToday: number; revenueThisMonth: number; activeSubscriptions: number; aiRequestsToday: number } } | undefined)?.data;

  return (
    <div className="flex flex-col">
      <Header title="Dashboard" subtitle="NextFly platform overview" />

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Stats grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Users"
            value={statsLoading ? '...' : formatNumber(s?.totalUsers ?? 0)}
            icon={<Users className="h-4 w-4" />}
            description="all time"
          />
          <StatCard
            title="Active Users"
            value={statsLoading ? '...' : formatNumber(s?.activeUsers ?? 0)}
            icon={<Users className="h-4 w-4" />}
            description="last 30 days"
          />
          <StatCard
            title="Monthly Revenue"
            value={statsLoading ? '...' : formatCurrency(s?.revenueThisMonth ?? 0)}
            icon={<DollarSign className="h-4 w-4" />}
            description="this month"
          />
          <StatCard
            title="Active Subscriptions"
            value={statsLoading ? '...' : formatNumber(s?.activeSubscriptions ?? 0)}
            icon={<CreditCard className="h-4 w-4" />}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* User Growth Chart */}
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="mb-4 font-semibold">User Growth (30 days)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={(growthData as { data: Array<{ date: string; newUsers: number; activeUsers: number }> } | undefined)?.data ?? []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="newUsers" stroke="hsl(var(--primary))" strokeWidth={2} name="New Users" dot={false} />
                <Line type="monotone" dataKey="activeUsers" stroke="hsl(var(--muted-foreground))" strokeWidth={2} name="Active" dot={false} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Chart */}
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="mb-4 font-semibold">Daily Revenue (30 days)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={(revenueData as { data: Array<{ date: string; revenue: number }> } | undefined)?.data ?? []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Stats */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">AI Usage Today</h3>
          </div>
          <p className="mt-2 text-3xl font-bold">{formatNumber(s?.aiRequestsToday ?? 0)}</p>
          <p className="text-sm text-muted-foreground">requests</p>
        </div>
      </div>
    </div>
  );
}
