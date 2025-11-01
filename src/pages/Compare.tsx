import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface District {
  id: string;
  district_name_en: string;
  district_name_local: string;
}

interface MonthlyData {
  work_days_generated: number;
  households_worked: number;
  persons_employed_total: number;
  wage_paid: number;
  works_completed: number;
}

const Compare = () => {
  const { t, i18n } = useTranslation();
  const [districts, setDistricts] = useState<District[]>([]);
  const [districtA, setDistrictA] = useState<string>("");
  const [districtB, setDistrictB] = useState<string>("");
  const [dataA, setDataA] = useState<MonthlyData | null>(null);
  const [dataB, setDataB] = useState<MonthlyData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDistricts();
  }, []);

  useEffect(() => {
    if (districtA) fetchDistrictData(districtA, "A");
  }, [districtA]);

  useEffect(() => {
    if (districtB) fetchDistrictData(districtB, "B");
  }, [districtB]);

  const fetchDistricts = async () => {
    try {
      const { data, error } = await supabase
        .from("districts")
        .select("id, district_name_en, district_name_local")
        .order("district_name_en");

      if (error) throw error;
      setDistricts(data || []);
    } catch (error) {
      console.error("Error fetching districts:", error);
      toast.error("Failed to load districts");
    } finally {
      setLoading(false);
    }
  };

  const fetchDistrictData = async (districtId: string, type: "A" | "B") => {
    try {
      const { data, error } = await supabase
        .from("district_monthly")
        .select("*")
        .eq("district_id", districtId)
        .order("year_month", { ascending: false })
        .limit(1);

      if (error) throw error;
      if (data && data.length > 0) {
        if (type === "A") {
          setDataA(data[0]);
        } else {
          setDataB(data[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching district data:", error);
      toast.error("Failed to load district data");
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-IN").format(num);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateDifference = (a: number, b: number) => {
    const diff = ((a - b) / b) * 100;
    return {
      value: Math.abs(diff).toFixed(1),
      isPositive: diff > 0,
    };
  };

  const getDistrictName = (districtId: string) => {
    const district = districts.find((d) => d.id === districtId);
    if (!district) return "";
    return i18n.language === "en"
      ? district.district_name_en
      : district.district_name_local;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <h1 className="mb-8 text-3xl font-bold">{t("compare.title")}</h1>

        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              {t("compare.selectFirst")}
            </label>
            <Select value={districtA} onValueChange={setDistrictA}>
              <SelectTrigger>
                <SelectValue placeholder={t("compare.selectFirst")} />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {districts.map((district) => (
                  <SelectItem key={district.id} value={district.id}>
                    {i18n.language === "en"
                      ? district.district_name_en
                      : district.district_name_local}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              {t("compare.selectSecond")}
            </label>
            <Select value={districtB} onValueChange={setDistrictB}>
              <SelectTrigger>
                <SelectValue placeholder={t("compare.selectSecond")} />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {districts.map((district) => (
                  <SelectItem key={district.id} value={district.id}>
                    {i18n.language === "en"
                      ? district.district_name_en
                      : district.district_name_local}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {dataA && dataB && (
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-center text-primary">
                  {getDistrictName(districtA)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.workDaysGenerated")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(dataA.work_days_generated)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.householdsWorked")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(dataA.households_worked)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.personsEmployed")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(dataA.persons_employed_total)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.wagesPaid")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(dataA.wage_paid)}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="flex items-center justify-center">
              <CardContent>
                <div className="text-center">
                  <p className="mb-4 text-4xl font-bold text-muted-foreground">
                    {t("compare.vsText")}
                  </p>
                  {Object.keys(dataA).map((key) => {
                    if (
                      ["work_days_generated", "households_worked", "persons_employed_total", "wage_paid"].includes(
                        key
                      )
                    ) {
                      const diff = calculateDifference(
                        dataA[key as keyof MonthlyData] as number,
                        dataB[key as keyof MonthlyData] as number
                      );
                      return (
                        <div key={key} className="mb-4">
                          <p
                            className={`text-lg font-semibold ${
                              diff.isPositive ? "text-accent" : "text-destructive"
                            }`}
                          >
                            {diff.value}%{" "}
                            {diff.isPositive
                              ? t("compare.higher")
                              : t("compare.lower")}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-center text-primary">
                  {getDistrictName(districtB)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.workDaysGenerated")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(dataB.work_days_generated)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.householdsWorked")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(dataB.households_worked)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.personsEmployed")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(dataB.persons_employed_total)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("dashboard.wagesPaid")}
                  </p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(dataB.wage_paid)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default Compare;
