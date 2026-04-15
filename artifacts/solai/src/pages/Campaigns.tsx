import { useListCampaigns } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Plus, Activity, Play, Pause, CheckCircle2, Megaphone } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Campaigns() {
  const { data: campaigns, isLoading } = useListCampaigns();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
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
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor active AI campaigns</p>
        </div>
        <Link href="/campaigns/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 glow-text">
          <Plus className="mr-2 h-4 w-4" /> New Campaign
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          [...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
        ) : campaigns?.length ? (
          campaigns.map((campaign) => (
            <motion.div variants={item} key={campaign.id}>
              <Link href={`/campaigns/${campaign.id}`}>
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-all cursor-pointer h-full flex flex-col group relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg group-hover:text-primary transition-colors">{campaign.name}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{campaign.productName}</p>
                      </div>
                      <StatusBadge status={campaign.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="mt-auto relative z-10">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground uppercase text-[10px] tracking-wider font-mono">Spend</p>
                        <p className="font-bold font-mono">${campaign.spentBudget.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground uppercase text-[10px] tracking-wider font-mono">ROAS</p>
                        <p className="font-bold font-mono text-primary">{campaign.roas ? `${campaign.roas}x` : 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground uppercase text-[10px] tracking-wider font-mono">Revenue</p>
                        <p className="font-bold font-mono">${campaign.revenue.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground uppercase text-[10px] tracking-wider font-mono">Platforms</p>
                        <p className="font-mono text-xs mt-1 truncate">{campaign.platforms.join(", ")}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-12 flex flex-col items-center justify-center border border-dashed border-border rounded-lg bg-card/20">
            <Megaphone className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No active campaigns</h3>
            <p className="text-sm text-muted-foreground mb-4 text-center max-w-sm">
              Deploy your first autonomous AI agent to start driving traffic and sales.
            </p>
            <Link href="/campaigns/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
              <Plus className="mr-2 h-4 w-4" /> Create Campaign
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'active':
      return <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-0 flex items-center gap-1"><div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" /> Active</Badge>;
    case 'paused':
      return <Badge variant="secondary" className="flex items-center gap-1"><Pause className="h-3 w-3" /> Paused</Badge>;
    case 'completed':
      return <Badge variant="outline" className="text-muted-foreground flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Done</Badge>;
    default:
      return <Badge variant="outline" className="text-muted-foreground">Draft</Badge>;
  }
}
