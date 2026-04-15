import { useGetBudgetAllocation, getGetBudgetAllocationQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, TrendingUp, DollarSign, Target } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { motion } from "framer-motion";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function BudgetAllocationView() {
  const { id } = useParams();
  const campaignId = Number(id);

  const { data: budget, isLoading } = useGetBudgetAllocation(campaignId, { 
    query: { 
      enabled: !!campaignId, 
      queryKey: getGetBudgetAllocationQueryKey(campaignId),
      refetchInterval: 5000 // Real-time feel
    } 
  });

  if (isLoading) {
    return <Skeleton className="h-[600px] w-full" />;
  }

  if (!budget) {
    return <div>Budget data not available</div>;
  }

  const pieData = budget.allocations.map(a => ({
    name: a.platform,
    value: a.allocated
  }));

  return (
    <motion.div 
      className="space-y-6 pb-24"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center gap-4">
        <Link href={`/campaigns/${campaignId}`} className="p-2 hover:bg-accent rounded-full transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Budget Allocation</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">System auto-routing funds based on performance metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-mono text-muted-foreground mb-1 uppercase">Total Budget</p>
              <p className="text-2xl font-bold font-mono">${budget.totalBudget.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-xs font-mono text-muted-foreground mb-1 uppercase">Spent</p>
              <p className="text-2xl font-bold font-mono text-destructive">${budget.spentBudget.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-mono text-muted-foreground mb-1 uppercase">Remaining</p>
              <p className="text-2xl font-bold font-mono text-primary">${budget.remainingBudget.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm flex flex-col">
          <CardHeader>
            <CardTitle>Platform Distribution</CardTitle>
            <CardDescription>Live network routing</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Allocated']}
                  contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '6px' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Network ROI Metrics</CardTitle>
            <CardDescription>Performance driving the allocation engine</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {budget.allocations.map((alloc, i) => (
              <div key={alloc.platform} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    {alloc.platform}
                  </span>
                  <span className="font-mono text-primary font-bold">{alloc.roas ? `${alloc.roas}x ROAS` : 'Evaluating...'}</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-1000 ease-out" 
                    style={{ width: `${(alloc.spent / alloc.allocated) * 100}%`, backgroundColor: COLORS[i % COLORS.length] }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground font-mono">
                  <span>Spent: ${alloc.spent.toLocaleString()}</span>
                  <span>Allocated: ${alloc.allocated.toLocaleString()}</span>
                </div>
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground border-t border-border/20 pt-2">
                  <span>{alloc.impressions.toLocaleString()} Impr.</span>
                  <span>{alloc.conversions} Conv.</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
