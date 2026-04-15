import { useGetCampaign, useGetCampaignAgents, useGetCampaignCreatives, useGetCampaignMessages, useGetCampaignOrders, useSendMessage, usePauseCampaign, useResumeCampaign, useUpdateCampaign, getGetCampaignQueryKey, getGetCampaignMessagesQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity, Pause, Play, Settings, Bot, Layout, MessageSquare, ShoppingCart, ExternalLink, Send, User, ChevronRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function CampaignDetail() {
  const { id } = useParams();
  const campaignId = Number(id);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: campaign, isLoading: isCampaignLoading } = useGetCampaign(campaignId, { query: { enabled: !!campaignId, queryKey: getGetCampaignQueryKey(campaignId) } });
  
  const pauseMutation = usePauseCampaign();
  const resumeMutation = useResumeCampaign();

  const handleToggleStatus = () => {
    if (!campaign) return;
    if (campaign.status === 'active') {
      pauseMutation.mutate({ id: campaignId }, {
        onSuccess: (data) => {
          toast({ title: "Campaign Paused", description: "Agent activities suspended." });
          queryClient.setQueryData(getGetCampaignQueryKey(campaignId), data);
        }
      });
    } else if (campaign.status === 'paused') {
      resumeMutation.mutate({ id: campaignId }, {
        onSuccess: (data) => {
          toast({ title: "Campaign Resumed", description: "Agent activities re-engaged." });
          queryClient.setQueryData(getGetCampaignQueryKey(campaignId), data);
        }
      });
    }
  };

  if (isCampaignLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!campaign) {
    return <div>Campaign not found</div>;
  }

  return (
    <motion.div 
      className="space-y-6 pb-24"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{campaign.name}</h1>
            <StatusBadge status={campaign.status} />
          </div>
          <p className="text-muted-foreground mt-1 font-mono text-sm">ID: {campaign.id} | {campaign.productName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/campaigns/${campaign.id}/budget`} className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 transition-colors">
            <Activity className="mr-2 h-4 w-4" /> Budget Control
          </Link>
          <Button 
            variant={campaign.status === 'active' ? "destructive" : "default"}
            onClick={handleToggleStatus}
            disabled={pauseMutation.isPending || resumeMutation.isPending || campaign.status === 'draft' || campaign.status === 'completed'}
          >
            {campaign.status === 'active' ? <><Pause className="mr-2 h-4 w-4" /> Halt Agent</> : <><Play className="mr-2 h-4 w-4" /> Resume Agent</>}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-card border-border border">
          <TabsTrigger value="overview" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"><Activity className="mr-2 h-4 w-4" /> Overview</TabsTrigger>
          <TabsTrigger value="agents" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"><Bot className="mr-2 h-4 w-4" /> Agents</TabsTrigger>
          <TabsTrigger value="creatives" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"><Layout className="mr-2 h-4 w-4" /> Creatives</TabsTrigger>
          <TabsTrigger value="chat" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"><MessageSquare className="mr-2 h-4 w-4" /> Live Chat</TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"><ShoppingCart className="mr-2 h-4 w-4" /> Orders</TabsTrigger>
        </TabsList>
        
        <div className="mt-6">
          <TabsContent value="overview">
            <OverviewTab campaign={campaign} />
          </TabsContent>
          <TabsContent value="agents">
            <AgentsTab campaignId={campaignId} />
          </TabsContent>
          <TabsContent value="creatives">
            <CreativesTab campaignId={campaignId} />
          </TabsContent>
          <TabsContent value="chat">
            <ChatTab campaignId={campaignId} />
          </TabsContent>
          <TabsContent value="orders">
            <OrdersTab campaignId={campaignId} />
          </TabsContent>
        </div>
      </Tabs>
    </motion.div>
  );
}

function OverviewTab({ campaign }: { campaign: any }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase text-muted-foreground tracking-wider font-mono">Total Spent</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold font-mono text-primary">${campaign.spentBudget.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground mt-1">of ${campaign.totalBudget.toLocaleString()} total</p>
        </CardContent>
      </Card>
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase text-muted-foreground tracking-wider font-mono">Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold font-mono">${campaign.revenue.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground mt-1">{campaign.conversions} conversions</p>
        </CardContent>
      </Card>
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase text-muted-foreground tracking-wider font-mono">ROAS</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold font-mono">{campaign.roas ? `${campaign.roas}x` : '-'}</div>
          <p className="text-xs text-muted-foreground mt-1">Return on ad spend</p>
        </CardContent>
      </Card>
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase text-muted-foreground tracking-wider font-mono">Impressions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold font-mono">{campaign.impressions.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground mt-1">{campaign.clicks} clicks • {campaign.ctr ? `${campaign.ctr}%` : '-'} CTR</p>
        </CardContent>
      </Card>

      <Card className="col-span-full border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle>System Target</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground uppercase font-mono tracking-wider mb-1">Product Description</p>
            <p className="text-sm">{campaign.productDescription}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground uppercase font-mono tracking-wider mb-1">Audience Parameters</p>
            <p className="text-sm">{campaign.targetAudience}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground uppercase font-mono tracking-wider mb-1">Active Networks</p>
            <div className="flex gap-2 mt-2">
              {campaign.platforms.map((p: string) => (
                <Badge key={p} variant="outline" className="font-mono">{p}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AgentsTab({ campaignId }: { campaignId: number }) {
  const { data: agents, isLoading } = useGetCampaignAgents(campaignId, { query: { enabled: !!campaignId } });

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      {agents?.map((agent, i) => (
        <motion.div
          key={agent.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <Card className="border-border/50 bg-card/50 overflow-hidden relative">
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${agent.status === 'running' ? 'bg-primary animate-pulse' : agent.status === 'failed' ? 'bg-destructive' : 'bg-muted'}`} />
            <CardContent className="p-4 pl-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Bot className="h-4 w-4 text-primary" />
                  <span className="font-bold font-mono">{agent.agentDisplayName}</span>
                  <Badge variant="outline" className="text-[10px] uppercase">{agent.agentName.replace('_', ' ')}</Badge>
                </div>
                <p className="text-sm font-medium">{agent.action}</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-2xl">{agent.details}</p>
              </div>
              <div className="text-right whitespace-nowrap">
                <div className="text-xs text-muted-foreground font-mono mb-1">{format(new Date(agent.createdAt), "HH:mm:ss")}</div>
                {agent.status === 'running' && <Badge className="bg-primary/20 text-primary border-0 font-mono text-[10px]">EXECUTING</Badge>}
                {agent.status === 'completed' && <Badge variant="secondary" className="font-mono text-[10px]">STANDBY</Badge>}
                {agent.status === 'failed' && <Badge variant="destructive" className="font-mono text-[10px]">ERROR</Badge>}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
      {!agents?.length && <div className="text-center py-12 text-muted-foreground">No agent logs found.</div>}
    </div>
  );
}

function CreativesTab({ campaignId }: { campaignId: number }) {
  const { data: creatives, isLoading } = useGetCampaignCreatives(campaignId, { query: { enabled: !!campaignId } });

  if (isLoading) return <div className="grid grid-cols-2 gap-4"><Skeleton className="h-64"/><Skeleton className="h-64"/></div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {creatives?.map((creative, i) => (
        <motion.div key={creative.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
          <Card className="overflow-hidden border-border/50 bg-card/50 h-full flex flex-col">
            <div className="relative aspect-video bg-muted flex items-center justify-center">
              {creative.imageUrl ? (
                <img src={creative.imageUrl} alt={creative.headline} className="w-full h-full object-cover" />
              ) : (
                <div className="text-muted-foreground font-mono text-xs text-center p-4">
                  [MEDIA_RENDER_PENDING]<br/>{creative.format}
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-2">
                <Badge variant="secondary" className="bg-background/80 backdrop-blur font-mono text-[10px] uppercase">
                  {creative.platform}
                </Badge>
              </div>
            </div>
            <CardContent className="p-4 flex-1 flex flex-col">
              <h4 className="font-bold text-sm mb-2">{creative.headline}</h4>
              <p className="text-xs text-muted-foreground mb-4 line-clamp-3 flex-1">{creative.copyText}</p>
              
              <div className="grid grid-cols-3 gap-2 mt-auto pt-4 border-t border-border/50">
                <div className="text-center">
                  <div className="text-[10px] text-muted-foreground font-mono uppercase mb-1">CTR</div>
                  <div className="font-bold font-mono text-xs">{creative.ctr ? `${creative.ctr}%` : '-'}</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-muted-foreground font-mono uppercase mb-1">IMPR</div>
                  <div className="font-bold font-mono text-xs">{creative.impressions}</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-muted-foreground font-mono uppercase mb-1">CLICKS</div>
                  <div className="font-bold font-mono text-xs">{creative.clicks}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
      {!creatives?.length && <div className="col-span-full text-center py-12 text-muted-foreground">No creatives generated yet.</div>}
    </div>
  );
}

function ChatTab({ campaignId }: { campaignId: number }) {
  const { data: messages, isLoading } = useGetCampaignMessages(campaignId, { query: { enabled: !!campaignId, queryKey: getGetCampaignMessagesQueryKey(campaignId) } });
  const [content, setContent] = useState("");
  const sendMessage = useSendMessage();
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    
    sendMessage.mutate({ data: { content } }, {
      onSuccess: () => {
        setContent("");
        queryClient.invalidateQueries({ queryKey: getGetCampaignMessagesQueryKey(campaignId) });
      }
    });
  };

  return (
    <Card className="border-border/50 bg-card/50 flex flex-col h-[600px]">
      <CardHeader className="border-b border-border/50 py-3 bg-background/50">
        <CardTitle className="text-sm font-mono flex items-center gap-2 text-primary">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          SALES_AGENT_TERMINAL
        </CardTitle>
      </CardHeader>
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-32"><Loader2 className="animate-spin text-primary" /></div>
          ) : messages?.map((msg, i) => (
            <motion.div 
              key={msg.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>
                <div className="flex items-center gap-2 mb-1">
                  {msg.role === 'agent' ? <Bot className="h-3 w-3" /> : <User className="h-3 w-3" />}
                  <span className="text-[10px] font-mono uppercase opacity-70">{msg.role}</span>
                  <span className="text-[10px] font-mono opacity-50 ml-auto">{format(new Date(msg.createdAt), "HH:mm")}</span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                {(msg.leadName || msg.intent) && msg.role === 'agent' && (
                  <div className="mt-2 pt-2 border-t border-border/20 text-[10px] font-mono opacity-70">
                    {msg.leadName && <div>LEAD: {msg.leadName}</div>}
                    {msg.intent && <div>INTENT: {msg.intent}</div>}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollArea>
      <div className="p-3 border-t border-border/50 bg-background/50">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input 
            value={content} 
            onChange={(e) => setContent(e.target.value)} 
            placeholder="Intervene in conversation..." 
            className="font-mono bg-background/50 border-primary/20 focus-visible:ring-primary/50"
            disabled={sendMessage.isPending}
          />
          <Button type="submit" size="icon" disabled={sendMessage.isPending || !content.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </Card>
  );
}

function OrdersTab({ campaignId }: { campaignId: number }) {
  const { data: orders, isLoading } = useGetCampaignOrders(campaignId, { query: { enabled: !!campaignId } });

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <Card className="border-border/50 bg-card/50">
      <Table>
        <TableHeader>
          <TableRow className="border-border/50 hover:bg-transparent">
            <TableHead className="font-mono text-xs">ORDER_ID</TableHead>
            <TableHead className="font-mono text-xs">CUSTOMER</TableHead>
            <TableHead className="font-mono text-xs">AMOUNT</TableHead>
            <TableHead className="font-mono text-xs">PLATFORM</TableHead>
            <TableHead className="font-mono text-xs">STATUS</TableHead>
            <TableHead className="font-mono text-xs text-right">TIME</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders?.map((order) => (
            <TableRow key={order.id} className="border-border/50 hover:bg-accent/50">
              <TableCell className="font-mono text-xs text-muted-foreground">{order.id}</TableCell>
              <TableCell>
                <div className="text-sm font-medium">{order.customerName}</div>
                <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
              </TableCell>
              <TableCell className="font-mono font-bold text-primary">${order.amount.toFixed(2)}</TableCell>
              <TableCell><Badge variant="outline" className="font-mono text-[10px]">{order.platform}</Badge></TableCell>
              <TableCell>
                <Badge variant={order.status === 'confirmed' ? "default" : order.status === 'pending' ? "secondary" : "outline"} className={order.status === 'confirmed' ? 'bg-primary/20 text-primary hover:bg-primary/20 border-0' : ''}>
                  {order.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right text-xs text-muted-foreground font-mono">
                {format(new Date(order.createdAt), "MMM d, HH:mm")}
              </TableCell>
            </TableRow>
          ))}
          {!orders?.length && (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                No orders captured yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'active':
      return <Badge className="bg-primary/20 text-primary border-primary/50 flex items-center gap-1.5 px-2 py-0.5"><div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" /> SYSTEM ACTIVE</Badge>;
    case 'paused':
      return <Badge variant="secondary" className="font-mono"><Pause className="h-3 w-3 mr-1" /> STANDBY</Badge>;
    case 'completed':
      return <Badge variant="outline" className="text-muted-foreground font-mono">TERMINATED</Badge>;
    default:
      return <Badge variant="outline" className="text-muted-foreground font-mono">DRAFT</Badge>;
  }
}
