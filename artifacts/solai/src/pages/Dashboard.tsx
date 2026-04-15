import { useGetDashboardSummary, useGetRecentActivity, useGetPlatformPerformance } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityItemStatus } from "@workspace/api-zod/src/generated/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { ArrowUpRight, ArrowDownRight, Activity, DollarSign, MousePointerClick, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useGetDashboardSummary();
  const { data: activity, isLoading: isActivityLoading } = useGetRecentActivity();
  const { data: platformPerformance, isLoading: isPlatformLoading } = useGetPlatformPerformance();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Mission Control</h1>
      </div>

      {isSummaryLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : summary ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard 
            title="Total Revenue" 
            value={`$${summary.totalRevenue.toLocaleString()}`}
            change={summary.revenueChange}
            icon={DollarSign}
          />
          <StatCard 
            title="Ad Spend" 
            value={`$${summary.totalAdSpend.toLocaleString()}`}
            icon={Activity}
          />
          <StatCard 
            title="Avg ROAS" 
            value={`${summary.averageRoas}x`}
            change={summary.roasChange}
            icon={ArrowUpRight}
          />
          <StatCard 
            title="Total Orders" 
            value={summary.totalOrders.toLocaleString()}
            change={summary.ordersChange}
            icon={ShoppingCart}
          />
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="h-4 w-4" /> Platform Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isPlatformLoading ? (
              <Skeleton className="h-full w-full" />
            ) : platformPerformance ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={platformPerformance}>
                  <XAxis dataKey="platform" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a' }} />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Revenue" />
                  <Bar dataKey="spend" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} name="Spend" />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="h-4 w-4" /> Agent Activity Feed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isActivityLoading ? (
              [...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
            ) : activity ? (
              activity.slice(0, 5).map((act, i) => (
                <motion.div variants={item} key={act.id} className="flex items-start gap-3 border-b border-border/50 pb-3 last:border-0">
                  <div className={`mt-1 h-2 w-2 rounded-full ${act.status === 'running' ? 'bg-primary animate-pulse' : act.status === 'failed' ? 'bg-destructive' : 'bg-muted-foreground'}`} />
                  <div>
                    <p className="text-sm font-medium">{act.agentDisplayName}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{act.action}</p>
                  </div>
                </motion.div>
              ))
            ) : null}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, change, icon: Icon }: { title: string, value: string, change?: number, icon: any }) {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-colors">
      <CardContent className="p-6 flex flex-col justify-between h-full space-y-4">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-sm font-medium uppercase tracking-wider">{title}</span>
          <Icon className="h-4 w-4 opacity-50" />
        </div>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold text-foreground font-mono">{value}</span>
          {change !== undefined && (
            <span className={`text-xs font-mono font-medium flex items-center ${change >= 0 ? 'text-primary' : 'text-destructive'}`}>
              {change >= 0 ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
              {Math.abs(change)}%
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
