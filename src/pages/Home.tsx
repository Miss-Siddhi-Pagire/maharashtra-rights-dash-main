import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MapPin, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

const Home = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [districts, setDistricts] = useState<District[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDistricts();
  }, []);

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

  const handleViewDashboard = () => {
    if (selectedDistrict) {
      navigate(`/dashboard/${selectedDistrict}`);
    } else {
      toast.error(t("home.selectDistrictFirst"));
    }
  };

  const handleUseLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          // For demo, just select first district
          if (districts.length > 0) {
            setSelectedDistrict(districts[0].id);
            toast.success("Location detected!");
          }
        },
        (error) => {
          toast.error("Unable to get your location");
        }
      );
    } else {
      toast.error("Geolocation is not supported by your browser");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center rounded-full bg-secondary/10 px-4 py-2 text-sm font-medium text-secondary">
            <TrendingUp className="mr-2 h-4 w-4" />
            {t("home.subtitle")}
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            {t("home.title")}
          </h1>

          <p className="mb-12 text-lg text-muted-foreground">
            {t("home.description")}
          </p>

          <Card className="mx-auto max-w-md">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    {t("home.selectDistrict")}
                  </label>
                  <Select
                    value={selectedDistrict}
                    onValueChange={setSelectedDistrict}
                    disabled={loading}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={
                          loading
                            ? t("common.loading")
                            : t("home.searchDistrict")
                        }
                      />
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

                <Button
                  onClick={handleViewDashboard}
                  disabled={!selectedDistrict}
                  className="w-full"
                  size="lg"
                >
                  {t("home.viewDashboard")}
                </Button>

                <Button
                  onClick={handleUseLocation}
                  variant="outline"
                  className="w-full"
                  size="lg"
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  {t("home.useMyLocation")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Home;
