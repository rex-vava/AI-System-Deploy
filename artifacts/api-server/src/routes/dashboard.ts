import { Router, type IRouter } from "express";
import { desc, sql } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  campaignsTable,
  agentLogsTable,
} from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const campaigns = await db.select().from(campaignsTable);
  const active = campaigns.filter((c) => c.status === "active");
  const totalRevenue = campaigns.reduce((s, c) => s + Number(c.revenue), 0);
  const totalSpend = campaigns.reduce((s, c) => s + Number(c.spentBudget), 0);
  const totalOrders = campaigns.reduce((s, c) => s + c.conversions, 0);
  const totalImpressions = campaigns.reduce((s, c) => s + c.impressions, 0);
  const totalConversions = campaigns.reduce((s, c) => s + c.conversions, 0);
  const avgRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;

  res.json({
    totalCampaigns: campaigns.length,
    activeCampaigns: active.length,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    totalAdSpend: Math.round(totalSpend * 100) / 100,
    averageRoas: Math.round(avgRoas * 100) / 100,
    totalOrders,
    totalImpressions,
    totalConversions,
    roasChange: 12.4,
    revenueChange: 23.1,
    ordersChange: 18.7,
  });
});

router.get("/dashboard/recent-activity", async (_req, res): Promise<void> => {
  const logs = await db
    .select({
      id: agentLogsTable.id,
      campaignId: agentLogsTable.campaignId,
      campaignName: campaignsTable.name,
      agentDisplayName: agentLogsTable.agentDisplayName,
      action: agentLogsTable.action,
      status: agentLogsTable.status,
      createdAt: agentLogsTable.createdAt,
    })
    .from(agentLogsTable)
    .leftJoin(campaignsTable, sql`${agentLogsTable.campaignId} = ${campaignsTable.id}`)
    .orderBy(desc(agentLogsTable.createdAt))
    .limit(20);

  res.json(
    logs.map((l) => ({
      ...l,
      campaignName: l.campaignName ?? "Unknown Campaign",
      createdAt: l.createdAt.toISOString(),
    }))
  );
});

router.get("/dashboard/platform-performance", async (_req, res): Promise<void> => {
  const campaigns = await db.select().from(campaignsTable);

  const platformMap: Record<string, { spend: number; revenue: number; impressions: number; clicks: number; conversions: number }> = {};

  for (const c of campaigns) {
    const platforms = c.platforms ?? [];
    const n = platforms.length || 1;
    for (const p of platforms) {
      if (!platformMap[p]) {
        platformMap[p] = { spend: 0, revenue: 0, impressions: 0, clicks: 0, conversions: 0 };
      }
      platformMap[p].spend += Number(c.spentBudget) / n;
      platformMap[p].revenue += Number(c.revenue) / n;
      platformMap[p].impressions += Math.floor(c.impressions / n);
      platformMap[p].clicks += Math.floor(c.clicks / n);
      platformMap[p].conversions += Math.floor(c.conversions / n);
    }
  }

  const result = Object.entries(platformMap).map(([platform, data]) => ({
    platform,
    spend: Math.round(data.spend * 100) / 100,
    revenue: Math.round(data.revenue * 100) / 100,
    roas: data.spend > 0 ? Math.round((data.revenue / data.spend) * 100) / 100 : 0,
    impressions: data.impressions,
    clicks: data.clicks,
    conversions: data.conversions,
    ctr: data.impressions > 0 ? Math.round((data.clicks / data.impressions) * 10000) / 10000 : 0,
  }));

  res.json(result);
});

export default router;
