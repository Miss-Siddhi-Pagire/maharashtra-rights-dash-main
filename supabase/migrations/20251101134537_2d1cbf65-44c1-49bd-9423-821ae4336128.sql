-- Enable PostGIS extension for geospatial features
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create districts table for Maharashtra
CREATE TABLE IF NOT EXISTS public.districts (
  id TEXT PRIMARY KEY,
  state TEXT NOT NULL DEFAULT 'Maharashtra',
  district_name_en TEXT NOT NULL,
  district_name_local TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  last_synced TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create district_monthly table for performance metrics
CREATE TABLE IF NOT EXISTS public.district_monthly (
  id TEXT PRIMARY KEY,
  district_id TEXT NOT NULL REFERENCES public.districts(id) ON DELETE CASCADE,
  year_month TEXT NOT NULL,
  work_days_generated INTEGER DEFAULT 0,
  households_worked INTEGER DEFAULT 0,
  persons_employed_total INTEGER DEFAULT 0,
  persons_employed_male INTEGER DEFAULT 0,
  persons_employed_female INTEGER DEFAULT 0,
  wage_paid BIGINT DEFAULT 0,
  works_completed INTEGER DEFAULT 0,
  avg_days_per_household DECIMAL(10, 2) DEFAULT 0,
  raw JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(district_id, year_month)
);

-- Create ingest_logs table for audit trail
CREATE TABLE IF NOT EXISTS public.ingest_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_at TIMESTAMPTZ DEFAULT now(),
  status TEXT NOT NULL,
  records INTEGER DEFAULT 0,
  notes TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_district_monthly_district_id ON public.district_monthly(district_id);
CREATE INDEX IF NOT EXISTS idx_district_monthly_year_month ON public.district_monthly(year_month);
CREATE INDEX IF NOT EXISTS idx_districts_location ON public.districts(latitude, longitude);

-- Enable RLS
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.district_monthly ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingest_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies (data is public)
CREATE POLICY "Districts are publicly readable" ON public.districts FOR SELECT USING (true);
CREATE POLICY "District monthly data is publicly readable" ON public.district_monthly FOR SELECT USING (true);
CREATE POLICY "Ingest logs are publicly readable" ON public.ingest_logs FOR SELECT USING (true);

-- Insert seed data for Maharashtra districts
INSERT INTO public.districts (id, district_name_en, district_name_local, latitude, longitude) VALUES
('maha_pune', 'Pune', 'पुणे', 18.5204, 73.8567),
('maha_mumbai', 'Mumbai', 'मुंबई', 19.0760, 72.8777),
('maha_nagpur', 'Nagpur', 'नागपूर', 21.1458, 79.0882),
('maha_nashik', 'Nashik', 'नाशिक', 19.9975, 73.7898),
('maha_aurangabad', 'Aurangabad', 'औरंगाबाद', 19.8762, 75.3433),
('maha_thane', 'Thane', 'ठाणे', 19.2183, 73.0169),
('maha_solapur', 'Solapur', 'सोलापूर', 17.6599, 75.9064),
('maha_kolhapur', 'Kolhapur', 'कोल्हापूर', 16.7050, 74.2433),
('maha_satara', 'Satara', 'सातारा', 17.6805, 73.9919),
('maha_raigad', 'Raigad', 'रायगड', 18.2467, 73.1953),
('maha_ahmednagar', 'Ahmednagar', 'अहमदनगर', 19.0948, 74.7480),
('maha_sangli', 'Sangli', 'सांगली', 16.8524, 74.5815),
('maha_jalgaon', 'Jalgaon', 'जळगाव', 21.0077, 75.5626),
('maha_akola', 'Akola', 'अकोला', 20.7002, 77.0082),
('maha_amravati', 'Amravati', 'अमरावती', 20.9374, 77.7796)
ON CONFLICT (id) DO NOTHING;

-- Insert sample monthly data for demonstration (last 12 months)
INSERT INTO public.district_monthly (id, district_id, year_month, work_days_generated, households_worked, persons_employed_total, persons_employed_male, persons_employed_female, wage_paid, works_completed, avg_days_per_household) VALUES
-- Pune district
('maha_pune_2024-01', 'maha_pune', '2024-01', 115000, 21500, 32800, 19200, 13600, 890123456, 1150, 5.35),
('maha_pune_2024-02', 'maha_pune', '2024-02', 118000, 22100, 33600, 19600, 14000, 912345678, 1180, 5.34),
('maha_pune_2024-03', 'maha_pune', '2024-03', 120000, 22500, 34200, 20000, 14200, 934567890, 1200, 5.33),
('maha_pune_2024-04', 'maha_pune', '2024-04', 122000, 22900, 34800, 20400, 14400, 956789012, 1220, 5.33),
('maha_pune_2024-05', 'maha_pune', '2024-05', 123000, 23100, 35100, 20500, 14600, 967890123, 1230, 5.32),
('maha_pune_2024-06', 'maha_pune', '2024-06', 124000, 23300, 35400, 20700, 14700, 978901234, 1240, 5.32),
('maha_pune_2024-07', 'maha_pune', '2024-07', 126000, 23600, 35800, 20900, 14900, 989012345, 1260, 5.34),
('maha_pune_2024-08', 'maha_pune', '2024-08', 128000, 23900, 36200, 21100, 15100, 1001234567, 1280, 5.35),
('maha_pune_2024-09', 'maha_pune', '2024-09', 127000, 23700, 36000, 21000, 15000, 995123456, 1270, 5.36),
('maha_pune_2024-10', 'maha_pune', '2024-10', 125000, 23500, 35600, 20800, 14800, 987654321, 1250, 5.32),
('maha_pune_2024-11', 'maha_pune', '2024-11', 132000, 24200, 36800, 21500, 15300, 1045678900, 1320, 5.45),
('maha_pune_2024-12', 'maha_pune', '2024-12', 135000, 24800, 37500, 21900, 15600, 1067890123, 1350, 5.44),
-- Mumbai district
('maha_mumbai_2024-01', 'maha_mumbai', '2024-01', 92000, 17800, 27000, 15500, 11500, 723456789, 920, 5.17),
('maha_mumbai_2024-02', 'maha_mumbai', '2024-02', 94000, 18100, 27500, 15800, 11700, 734567890, 940, 5.19),
('maha_mumbai_2024-03', 'maha_mumbai', '2024-03', 95000, 18300, 27800, 16000, 11800, 745678901, 950, 5.19),
('maha_mumbai_2024-04', 'maha_mumbai', '2024-04', 96000, 18500, 28100, 16100, 12000, 756789012, 960, 5.18),
('maha_mumbai_2024-05', 'maha_mumbai', '2024-05', 97000, 18700, 28400, 16300, 12100, 767890123, 970, 5.18),
('maha_mumbai_2024-06', 'maha_mumbai', '2024-06', 98000, 18900, 28700, 16500, 12200, 778901234, 980, 5.18),
('maha_mumbai_2024-07', 'maha_mumbai', '2024-07', 99000, 19100, 29000, 16600, 12400, 789012345, 990, 5.18),
('maha_mumbai_2024-08', 'maha_mumbai', '2024-08', 101000, 19400, 29500, 16900, 12600, 801234567, 1010, 5.20),
('maha_mumbai_2024-09', 'maha_mumbai', '2024-09', 102000, 19600, 29800, 17100, 12700, 812345678, 1020, 5.20),
('maha_mumbai_2024-10', 'maha_mumbai', '2024-10', 98000, 18900, 28700, 16500, 12200, 765432100, 980, 5.18),
('maha_mumbai_2024-11', 'maha_mumbai', '2024-11', 105000, 19800, 30100, 17300, 12800, 823456789, 1050, 5.30),
('maha_mumbai_2024-12', 'maha_mumbai', '2024-12', 108000, 20300, 30800, 17700, 13100, 845678901, 1080, 5.32),
-- Nagpur district
('maha_nagpur_2024-01', 'maha_nagpur', '2024-01', 135000, 27100, 40800, 23600, 17200, 1123456789, 1350, 4.98),
('maha_nagpur_2024-02', 'maha_nagpur', '2024-02', 137000, 27500, 41400, 24000, 17400, 1145678901, 1370, 4.98),
('maha_nagpur_2024-03', 'maha_nagpur', '2024-03', 139000, 27800, 41900, 24300, 17600, 1156789012, 1390, 5.00),
('maha_nagpur_2024-04', 'maha_nagpur', '2024-04', 140000, 28100, 42300, 24500, 17800, 1167890123, 1400, 4.98),
('maha_nagpur_2024-05', 'maha_nagpur', '2024-05', 142000, 28400, 42800, 24800, 18000, 1189012345, 1420, 5.00),
('maha_nagpur_2024-06', 'maha_nagpur', '2024-06', 143000, 28600, 43100, 25000, 18100, 1201234567, 1430, 5.00),
('maha_nagpur_2024-07', 'maha_nagpur', '2024-07', 144000, 28800, 43400, 25100, 18300, 1212345678, 1440, 5.00),
('maha_nagpur_2024-08', 'maha_nagpur', '2024-08', 146000, 29200, 44000, 25500, 18500, 1234567890, 1460, 5.00),
('maha_nagpur_2024-09', 'maha_nagpur', '2024-09', 147000, 29400, 44300, 25700, 18600, 1245678901, 1470, 5.00),
('maha_nagpur_2024-10', 'maha_nagpur', '2024-10', 145000, 28900, 43500, 25200, 18300, 1234567890, 1450, 5.02),
('maha_nagpur_2024-11', 'maha_nagpur', '2024-11', 152000, 30100, 45600, 26400, 19200, 1298765432, 1520, 5.05),
('maha_nagpur_2024-12', 'maha_nagpur', '2024-12', 155000, 30800, 46500, 26900, 19600, 1323456789, 1550, 5.03)
ON CONFLICT (id) DO NOTHING;