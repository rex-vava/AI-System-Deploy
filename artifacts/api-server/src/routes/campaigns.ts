import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  campaignsTable,
  agentLogsTable,
  creativesTable,
  messagesTable,
  ordersTable,
} from "@workspace/db";
import {
  CreateCampaignBody,
  UpdateCampaignBody,
  GetCampaignParams,
  UpdateCampaignParams,
  PauseCampaignParams,
  ResumeCampaignParams,
  GetCampaignAgentsParams,
  GetCampaignCreativesParams,
  GetCampaignMessagesParams,
  GetCampaignOrdersParams,
  GetBudgetAllocationParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatCampaign(c: typeof campaignsTable.$inferSelect) {
  return {
    ...c,
    totalBudget: Number(c.totalBudget),
    spentBudget: Number(c.spentBudget),
    dailyBudget: Number(c.dailyBudget),
    revenue: Number(c.revenue),
    roas: c.roas != null ? Number(c.roas) : null,
    ctr: c.ctr != null ? Number(c.ctr) : null,
    cpc: c.cpc != null ? Number(c.cpc) : null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

router.get("/campaigns", async (req, res): Promise<void> => {
  const campaigns = await db
    .select()
    .from(campaignsTable)
    .orderBy(desc(campaignsTable.createdAt));
  res.json(campaigns.map(formatCampaign));
});

router.post("/campaigns", async (req, res): Promise<void> => {
  const parsed = CreateCampaignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const d = parsed.data;
  const [campaign] = await db
    .insert(campaignsTable)
    .values({
      name: d.name,
      productName: d.productName,
      productDescription: d.productDescription,
      productImageUrl: d.productImageUrl ?? null,
      totalBudget: String(d.totalBudget),
      dailyBudget: String(d.dailyBudget),
      targetAudience: d.targetAudience,
      platforms: d.platforms,
      status: "active",
    })
    .returning();

  // Seed initial agent logs for the new campaign
  await db.insert(agentLogsTable).values([
    {
      campaignId: campaign.id,
      agentName: "campaign_planner",
      agentDisplayName: "Campaign Planner",
      action: "Analyzing product and target audience",
      details: `Researching best platforms for: ${d.targetAudience}. Evaluating Meta, Google, TikTok reach and CPM rates.`,
      status: "running",
    },
  ]);

  res.status(201).json(formatCampaign(campaign));
});

router.get("/campaigns/:id", async (req, res): Promise<void> => {
  const params = GetCampaignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, params.data.id));
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }
  res.json(formatCampaign(campaign));
});

router.patch("/campaigns/:id", async (req, res): Promise<void> => {
  const params = UpdateCampaignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCampaignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const d = parsed.data;
  const updates: Record<string, unknown> = {};
  if (d.name != null) updates.name = d.name;
  if (d.status != null) updates.status = d.status;
  if (d.dailyBudget != null) updates.dailyBudget = String(d.dailyBudget);
  if (d.targetAudience != null) updates.targetAudience = d.targetAudience;

  const [campaign] = await db
    .update(campaignsTable)
    .set(updates)
    .where(eq(campaignsTable.id, params.data.id))
    .returning();
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }
  res.json(formatCampaign(campaign));
});

router.post("/campaigns/:id/pause", async (req, res): Promise<void> => {
  const params = PauseCampaignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [campaign] = await db
    .update(campaignsTable)
    .set({ status: "paused" })
    .where(eq(campaignsTable.id, params.data.id))
    .returning();
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }
  res.json(formatCampaign(campaign));
});

router.post("/campaigns/:id/resume", async (req, res): Promise<void> => {
  const params = ResumeCampaignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [campaign] = await db
    .update(campaignsTable)
    .set({ status: "active" })
    .where(eq(campaignsTable.id, params.data.id))
    .returning();
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }
  res.json(formatCampaign(campaign));
});

router.get("/campaigns/:id/agents", async (req, res): Promise<void> => {
  const params = GetCampaignAgentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const logs = await db
    .select()
    .from(agentLogsTable)
    .where(eq(agentLogsTable.campaignId, params.data.id))
    .orderBy(desc(agentLogsTable.createdAt));
  res.json(logs.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() })));
});

router.get("/campaigns/:id/creatives", async (req, res): Promise<void> => {
  const params = GetCampaignCreativesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const creatives = await db
    .select()
    .from(creativesTable)
    .where(eq(creativesTable.campaignId, params.data.id))
    .orderBy(desc(creativesTable.createdAt));
  res.json(
    creatives.map((c) => ({
      ...c,
      ctr: c.ctr != null ? Number(c.ctr) : null,
      createdAt: c.createdAt.toISOString(),
    }))
  );
});

router.get("/campaigns/:id/messages", async (req, res): Promise<void> => {
  const params = GetCampaignMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.campaignId, params.data.id))
    .orderBy(messagesTable.createdAt);
  res.json(
    messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))
  );
});

router.post("/campaigns/:id/messages", async (req, res): Promise<void> => {
  const params = GetCampaignMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = req.body as { content?: string; leadName?: string; leadEmail?: string };
  if (!body.content) {
    res.status(400).json({ error: "content is required" });
    return;
  }

  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, params.data.id));
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }

  // Save user message
  await db.insert(messagesTable).values({
    campaignId: params.data.id,
    role: "user",
    content: body.content,
    leadName: body.leadName ?? null,
    leadEmail: body.leadEmail ?? null,
    intent: null,
  });

  // Generate sales agent reply
  const userMsg = body.content.toLowerCase();
  let agentReply = "";
  let intent = "inquiry";

  if (userMsg.includes("price") || userMsg.includes("cost") || userMsg.includes("how much")) {
    intent = "pricing";
    agentReply = `Great question! ${campaign.productName} is available at a special price for our early customers. Would you like me to walk you through our current offer and what's included? I can also check if you qualify for any discounts.`;
  } else if (userMsg.includes("buy") || userMsg.includes("order") || userMsg.includes("purchase")) {
    intent = "purchase";
    agentReply = `Excellent! I'd love to help you get ${campaign.productName} today. To complete your order, I'll need a few quick details. Could you share your name and preferred email address so I can send you the order confirmation?`;
  } else if (userMsg.includes("ship") || userMsg.includes("deliver") || userMsg.includes("when")) {
    intent = "shipping";
    agentReply = `We offer fast delivery right to your door. Standard shipping typically takes 3-5 business days, and we also offer express delivery options. Where would you like your ${campaign.productName} shipped?`;
  } else if (userMsg.includes("return") || userMsg.includes("refund")) {
    intent = "support";
    agentReply = `We stand behind our products 100%. We offer a 30-day hassle-free return policy. If you're not completely satisfied with ${campaign.productName}, we'll make it right. Is there anything specific you'd like to know before purchasing?`;
  } else if (userMsg.includes("hello") || userMsg.includes("hi") || userMsg.includes("hey")) {
    intent = "greeting";
    agentReply = `Hello! I'm your dedicated sales assistant for ${campaign.productName}. I'm here to answer any questions, help you find the perfect fit, and make sure your shopping experience is smooth and easy. What can I help you with today?`;
  } else {
    intent = "general";
    agentReply = `Thanks for your interest in ${campaign.productName}! ${campaign.productDescription}. This is exactly what ${campaign.targetAudience} have been looking for. Can I tell you more about why our customers love it, or would you like to know about pricing and availability?`;
  }

  const [agentMessage] = await db
    .insert(messagesTable)
    .values({
      campaignId: params.data.id,
      role: "agent",
      content: agentReply,
      leadName: body.leadName ?? null,
      leadEmail: body.leadEmail ?? null,
      intent,
    })
    .returning();

  res.json({ ...agentMessage, createdAt: agentMessage.createdAt.toISOString() });
});

router.get("/campaigns/:id/orders", async (req, res): Promise<void> => {
  const params = GetCampaignOrdersParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.campaignId, params.data.id))
    .orderBy(desc(ordersTable.createdAt));
  res.json(
    orders.map((o) => ({
      ...o,
      amount: Number(o.amount),
      createdAt: o.createdAt.toISOString(),
    }))
  );
});

router.get("/campaigns/:id/budget-allocation", async (req, res): Promise<void> => {
  const params = GetBudgetAllocationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, params.data.id));
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }

  const total = Number(campaign.totalBudget);
  const spent = Number(campaign.spentBudget);
  const platforms = campaign.platforms ?? ["Meta", "Google"];
  const n = platforms.length || 1;

  const allocations = platforms.map((platform, i) => {
    const weight = i === 0 ? 0.5 : 0.5 / (n - 1);
    const platformSpent = spent * weight;
    const platformAllocated = total * weight;
    const platformRoas = 2.5 + Math.random() * 2;
    return {
      platform,
      allocated: Math.round(platformAllocated * 100) / 100,
      spent: Math.round(platformSpent * 100) / 100,
      roas: Math.round(platformRoas * 100) / 100,
      impressions: Math.floor(campaign.impressions * weight),
      conversions: Math.floor(campaign.conversions * weight),
    };
  });

  res.json({
    campaignId: campaign.id,
    totalBudget: total,
    spentBudget: spent,
    remainingBudget: Math.max(0, total - spent),
    allocations,
  });
});

export default router;
