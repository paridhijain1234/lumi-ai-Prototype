CREATE TABLE public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL,
  store_code text NOT NULL UNIQUE,
  operating_hours text NOT NULL DEFAULT '09:00–21:00',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stores TO anon, authenticated;
GRANT ALL ON public.stores TO service_role;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo users can manage stores" ON public.stores FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'Store Associate',
  status text NOT NULL DEFAULT 'Active',
  email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff TO anon, authenticated;
GRANT ALL ON public.staff TO service_role;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo users can manage staff" ON public.staff FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  device_code text NOT NULL UNIQUE,
  assigned_staff_id uuid REFERENCES public.staff(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'Online',
  battery_level integer NOT NULL DEFAULT 80,
  connectivity_status text NOT NULL DEFAULT 'Connected',
  firmware_version text NOT NULL DEFAULT 'Demo v0.1',
  device_state text NOT NULL DEFAULT 'Synced',
  is_demo boolean NOT NULL DEFAULT true,
  last_sync_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.devices TO anon, authenticated;
GRANT ALL ON public.devices TO service_role;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo users can manage devices" ON public.devices FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  sku text NOT NULL,
  category text NOT NULL,
  current_stock integer NOT NULL DEFAULT 0,
  reorder_threshold integer NOT NULL DEFAULT 10,
  average_daily_demand numeric NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (store_id, sku)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory TO anon, authenticated;
GRANT ALL ON public.inventory TO service_role;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo users can manage inventory" ON public.inventory FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  device_id uuid REFERENCES public.devices(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  priority text NOT NULL DEFAULT 'Medium',
  description text NOT NULL,
  suggested_action text NOT NULL,
  status text NOT NULL DEFAULT 'New',
  is_simulated boolean NOT NULL DEFAULT true,
  source text NOT NULL DEFAULT 'demo',
  occurred_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO anon, authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo users can manage events" ON public.events FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  event_id uuid REFERENCES public.events(id) ON DELETE SET NULL,
  recommendation_type text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'Open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recommendations TO anon, authenticated;
GRANT ALL ON public.recommendations TO service_role;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo users can manage recommendations" ON public.recommendations FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.demand_forecasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.inventory(id) ON DELETE CASCADE,
  forecast_date date NOT NULL,
  historical_quantity numeric NOT NULL DEFAULT 0,
  forecast_quantity numeric NOT NULL DEFAULT 0,
  actual_quantity numeric,
  model_type text NOT NULL DEFAULT 'Transparent demo rule',
  is_demo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.demand_forecasts TO anon, authenticated;
GRANT ALL ON public.demand_forecasts TO service_role;
ALTER TABLE public.demand_forecasts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo users can manage forecasts" ON public.demand_forecasts FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.update_lumi_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_stores_updated_at BEFORE UPDATE ON public.stores FOR EACH ROW EXECUTE FUNCTION public.update_lumi_updated_at();
CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON public.staff FOR EACH ROW EXECUTE FUNCTION public.update_lumi_updated_at();
CREATE TRIGGER update_devices_updated_at BEFORE UPDATE ON public.devices FOR EACH ROW EXECUTE FUNCTION public.update_lumi_updated_at();
CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON public.inventory FOR EACH ROW EXECUTE FUNCTION public.update_lumi_updated_at();
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.update_lumi_updated_at();
CREATE TRIGGER update_recommendations_updated_at BEFORE UPDATE ON public.recommendations FOR EACH ROW EXECUTE FUNCTION public.update_lumi_updated_at();

INSERT INTO public.stores (id, name, location, store_code, operating_hours) VALUES
('00000000-0000-0000-0000-000000000001', 'Northside Store', 'Bengaluru · Indiranagar', 'NS-014', '09:00–21:00');

INSERT INTO public.staff (id, store_id, name, role, status, email) VALUES
('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'Aarav Rao', 'Store Manager', 'Active', 'aarav.rao@northside.demo'),
('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', 'Maya Shah', 'Store Associate', 'Active', 'maya.shah@northside.demo'),
('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', 'Kabir Singh', 'Store Associate', 'Active', 'kabir.singh@northside.demo'),
('00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000001', 'Nisha Iyer', 'Store Associate', 'Inactive', 'nisha.iyer@northside.demo');

INSERT INTO public.devices (id, store_id, device_code, assigned_staff_id, status, battery_level, connectivity_status, firmware_version, device_state, last_sync_at) VALUES
('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000001', 'LUMI-001', '00000000-0000-0000-0000-000000000102', 'Online', 82, 'Connected', 'Demo v0.1', 'Recording', now() - interval '2 minutes'),
('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000001', 'LUMI-002', '00000000-0000-0000-0000-000000000103', 'Online', 64, 'Connected', 'Demo v0.1', 'Synced', now() - interval '4 minutes'),
('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000001', 'LUMI-003', NULL, 'Offline', 31, 'Disconnected', 'Demo v0.1', 'Offline', now() - interval '27 minutes'),
('00000000-0000-0000-0000-000000000204', '00000000-0000-0000-0000-000000000001', 'LUMI-004', '00000000-0000-0000-0000-000000000102', 'Online', 93, 'Connected', 'Demo v0.1', 'Charging', now() - interval '1 minute');

INSERT INTO public.inventory (id, store_id, product_name, sku, category, current_stock, reorder_threshold, average_daily_demand) VALUES
('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000001', 'Cotton Tee', '4412', 'Apparel', 6, 12, 4.2),
('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000001', 'Aurora Face Wash', 'FW-208', 'Beauty', 4, 10, 3.6),
('00000000-0000-0000-0000-000000000303', '00000000-0000-0000-0000-000000000001', 'Cold Brew 500ml', 'CB-500', 'Grocery', 18, 16, 8.5),
('00000000-0000-0000-0000-000000000304', '00000000-0000-0000-0000-000000000001', 'Almond Milk', 'AM-1L', 'Grocery', 9, 12, 4.1),
('00000000-0000-0000-0000-000000000305', '00000000-0000-0000-0000-000000000001', 'Everyday Sneakers', 'SN-721', 'Footwear', 0, 8, 2.4),
('00000000-0000-0000-0000-000000000306', '00000000-0000-0000-0000-000000000001', 'Linen Overshirt', 'OS-119', 'Apparel', 22, 8, 2.1),
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Daily SPF 50', 'SPF-050', 'Beauty', 7, 10, 2.7),
('00000000-0000-0000-0000-000000000308', '00000000-0000-0000-0000-000000000001', 'Canvas Tote', 'CT-005', 'Accessories', 14, 8, 1.6);