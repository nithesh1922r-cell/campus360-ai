import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  AreaChart, Area, PieChart, Pie, Cell,
} from 'recharts';
import { analyticsData } from '../data/mockData';
import StatCard from '../components/StatCard';
import { TrendingUp, Building2, Clock3, AlertTriangle } from 'lucide-react';

const CYAN = '#2dd4f0';
const PIE_COLORS = ['#2dd4f0', '#4f8ff7', '#a78bfa', '#fb923c'];

const tooltipStyle = {
  background: '#131c2e', border: '1px solid #253248', borderRadius: 10, fontSize: 12, color: '#eaf0fb',
};

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
      <p className="mb-4 font-display text-sm font-semibold text-(--color-text-primary)">{title}</p>
      {children}
    </div>
  );
}

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Analytics</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">Utilization and activity trends across campus spaces.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Avg. Venue Utilization" value="63%" icon={Building2} tone="cyan" trend="+4% vs last week" />
        <StatCard label="Peak Hour" value="11 AM" icon={Clock3} tone="blue" trend="90% campus activity" />
        <StatCard label="Weekly Bookings" value="88" icon={TrendingUp} tone="emerald" trend="+12 vs last week" />
        <StatCard label="Open Alerts" value="18" icon={AlertTriangle} tone="red" trend="5 attention required" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Venue Utilization (%)">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analyticsData.venueUtilization} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid stroke="#1c2536" horizontal={false} />
              <XAxis type="number" stroke="#5b6b88" fontSize={11} />
              <YAxis dataKey="name" type="category" stroke="#5b6b88" fontSize={11} width={110} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#182338' }} />
              <Bar dataKey="utilization" fill={CYAN} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Daily Bookings">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analyticsData.dailyBookings}>
              <CartesianGrid stroke="#1c2536" vertical={false} />
              <XAxis dataKey="day" stroke="#5b6b88" fontSize={11} />
              <YAxis stroke="#5b6b88" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#182338' }} />
              <Bar dataKey="bookings" fill="#4f8ff7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Peak Campus Hours">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={analyticsData.peakHours}>
              <defs>
                <linearGradient id="peakFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CYAN} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1c2536" vertical={false} />
              <XAxis dataKey="hour" stroke="#5b6b88" fontSize={11} />
              <YAxis stroke="#5b6b88" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="activity" stroke={CYAN} fill="url(#peakFill)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ChartCard title="Space Allocation">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={analyticsData.spaceAllocation} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {analyticsData.spaceAllocation.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Alerts by Category">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={analyticsData.alertsByCategory} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {analyticsData.alertsByCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
