import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Share2,
  Info,
  Users,
  Briefcase,
  IndianRupee,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

interface DistrictData {
  district_name_en: string;
  district_name_local: string;
  last_synced: string;
}

interface MonthlyData {
  year_month: string;
  work_days_generated: number;
  households_worked: number;
  persons_employed_total: number;
  persons_employed_male: number;
  persons_employed_female: number;
  wage_paid: number;
  works_completed: number;
  avg_days_per_household: number;
}

const Dashboard = () => {
  const { districtId } = useParams<{ districtId: string }>();
  const { t, i18n } = useTranslation();
  const [district, setDistrict] = useState<DistrictData | null>(null);
  const [currentData, setCurrentData] = useState<MonthlyData | null>(null);
  const [trendData, setTrendData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (districtId) {
      fetchDashboardData();
    }
  }, [districtId]);

  const fetchDashboardData = async () => {
    try {
      // Fetch district info
      const { data: districtInfo, error: districtError } = await supabase
        .from("districts")
        .select("district_name_en, district_name_local, last_synced")
        .eq("id", districtId)
        .single();

      if (districtError) throw districtError;
      setDistrict(districtInfo);

      // Fetch latest monthly data
      const { data: monthlyData, error: monthlyError } = await supabase
        .from("district_monthly")
        .select("*")
        .eq("district_id", districtId)
        .order("year_month", { ascending: false })
        .limit(1);

      if (monthlyError) throw monthlyError;
      if (monthlyData && monthlyData.length > 0) {
        setCurrentData(monthlyData[0]);
      }

      // Fetch trend data (last 12 months)
      const { data: trend, error: trendError } = await supabase
        .from("district_monthly")
        .select("*")
        .eq("district_id", districtId)
        .order("year_month", { ascending: true })
        .limit(12);

      if (trendError) throw trendError;
      setTrendData(trend || []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-IN").format(num);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `MGNREGA Dashboard - ${district?.district_name_en}`,
        text: "Check out the MGNREGA performance data",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="text-muted-foreground">{t("common.loading")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!district || !currentData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-muted-foreground">{t("common.noData")}</p>
          <Link to="/">
            <Button className="mt-4">{t("common.back")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">
                {i18n.language === "en"
                  ? district.district_name_en
                  : district.district_name_local}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t("dashboard.lastUpdated")}:{" "}
                {new Date(district.last_synced).toLocaleDateString()}
              </p>
            </div>
          </div>
          <Button onClick={handleShare} variant="outline">
            <Share2 className="mr-2 h-4 w-4" />
            {t("dashboard.share")}
          </Button>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("dashboard.workDaysGenerated")}
              </CardTitle>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">{t("dashboard.tooltips.workDays")}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(currentData.work_days_generated)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("dashboard.householdsWorked")}
              </CardTitle>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">{t("dashboard.tooltips.households")}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(currentData.households_worked)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("dashboard.personsEmployed")}
              </CardTitle>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">{t("dashboard.tooltips.persons")}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(currentData.persons_employed_total)}
              </div>
              <div className="mt-2 flex gap-2">
                <Badge variant="secondary">
                  {t("dashboard.male")}: {formatNumber(currentData.persons_employed_male)}
                </Badge>
                <Badge variant="secondary">
                  {t("dashboard.female")}: {formatNumber(currentData.persons_employed_female)}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("dashboard.wagesPaid")}
              </CardTitle>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">{t("dashboard.tooltips.wages")}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(currentData.wage_paid)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("dashboard.worksCompleted")}
              </CardTitle>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">{t("dashboard.tooltips.works")}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(currentData.works_completed)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("dashboard.trend")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year_month" />
                  <YAxis />
                  <RechartsTooltip />
                  <Line
                    type="monotone"
                    dataKey="work_days_generated"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("dashboard.wagesPaid")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year_month" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="wage_paid" fill="hsl(var(--secondary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
