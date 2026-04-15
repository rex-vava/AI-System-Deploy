import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateCampaign } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Rocket, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const PLATFORMS = [
  { id: "Meta", label: "Meta (Facebook/Instagram)" },
  { id: "Google", label: "Google Ads" },
  { id: "TikTok", label: "TikTok Ads" },
  { id: "LinkedIn", label: "LinkedIn Ads" },
] as const;

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  productName: z.string().min(2, "Product name is required."),
  productDescription: z.string().min(10, "Description is required (min 10 chars)."),
  productImageUrl: z.string().url("Must be a valid URL.").optional().or(z.literal("")),
  totalBudget: z.coerce.number().min(10, "Total budget must be at least $10."),
  dailyBudget: z.coerce.number().min(1, "Daily budget must be at least $1."),
  targetAudience: z.string().min(5, "Target audience description is required."),
  platforms: z.array(z.string()).min(1, "Select at least one platform."),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewCampaign() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createCampaign = useCreateCampaign();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      productName: "",
      productDescription: "",
      productImageUrl: "",
      totalBudget: 1000,
      dailyBudget: 50,
      targetAudience: "",
      platforms: ["Meta"],
    },
  });

  function onSubmit(data: FormValues) {
    createCampaign.mutate(
      { data: { ...data, productImageUrl: data.productImageUrl || null } },
      {
        onSuccess: (res) => {
          toast({
            title: "Agent Deployed",
            description: "Your autonomous campaign has been initiated.",
          });
          setLocation(`/campaigns/${res.id}`);
        },
        onError: () => {
          toast({
            title: "Deployment Failed",
            description: "There was an error starting your campaign.",
            variant: "destructive",
          });
        }
      }
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6 pb-24"
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Deploy Agent</h1>
        <p className="text-muted-foreground mt-1">Configure your AI ad engine</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Campaign Identity</CardTitle>
              <CardDescription>Internal naming and product details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campaign Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Q3 Retargeting" {...field} className="bg-background/50 font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="productName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name</FormLabel>
                      <FormControl>
                        <Input placeholder="SolAI Pro" {...field} className="bg-background/50 font-mono" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="productImageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Image URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} className="bg-background/50 font-mono" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="productDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Details</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe the product value proposition. The AI will use this to generate creative copy." 
                        className="resize-none min-h-[100px] bg-background/50 font-mono" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Targeting & Logistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="targetAudience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Audience</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g. E-commerce founders doing $1M+ ARR looking to automate their ad workflows" 
                        className="resize-none bg-background/50 font-mono" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="totalBudget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Budget ($)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} className="bg-background/50 font-mono text-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dailyBudget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Daily Limit ($)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} className="bg-background/50 font-mono text-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="platforms"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-base">Distribution Platforms</FormLabel>
                      <FormDescription>
                        The AI will automatically allocate budget across selected platforms.
                      </FormDescription>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {PLATFORMS.map((item) => (
                        <FormField
                          key={item.id}
                          control={form.control}
                          name="platforms"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={item.id}
                                className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border/50 p-4 hover:bg-accent/50 transition-colors"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...field.value, item.id])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== item.id
                                            )
                                          )
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-mono font-normal cursor-pointer">
                                  {item.label}
                                </FormLabel>
                              </FormItem>
                            )
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Button type="submit" className="w-full h-12 text-lg font-bold tracking-wider glow-text" disabled={createCampaign.isPending}>
            {createCampaign.isPending ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> INITIALIZING SYSTEM...</>
            ) : (
              <><Rocket className="mr-2 h-5 w-5" /> DEPLOY AGENT</>
            )}
          </Button>
        </form>
      </Form>
    </motion.div>
  );
}
