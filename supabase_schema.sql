-- ============================================================================
-- TRASPASA MÉXICO - ESQUEMA SQL COMPLETO Y ACTUALIZADO PARA SUPABASE
-- Proyecto: tradia@appdesign.appdesignproyectos.com's Project (krwrevgvwlptzujjrgms)
-- Incluye: Auth + Credenciales (haroldo90 / admin_1) + Perfil con Avatar +
--          CMS Total + Slider + Interruptores de Secciones + Contacto/Redes +
--          Botón Flotante WhatsApp + Catálogo + CRM + RLS + Storage
-- Ejecuta este archivo completo en Supabase -> SQL Editor -> New Query -> Run
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. FUNCIÓN GENÉRICA PARA ACTUALIZAR updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. TABLA DE PERFILES, AVATAR Y ROLES (RBAC)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'comprador' CHECK (role IN ('comprador', 'vendedor', 'broker', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migración segura si la tabla ya existía
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT NOT NULL DEFAULT '';

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Helper SECURITY DEFINER para validar rol admin sin recursión en RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Resolver correo a partir de Usuario o Correo para Login flexible
CREATE OR REPLACE FUNCTION public.resolve_login_email(p_identifier TEXT)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email
  FROM public.profiles
  WHERE lower(username) = lower(trim(p_identifier))
     OR lower(email) = lower(trim(p_identifier))
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.resolve_login_email(TEXT) TO anon, authenticated;

-- Trigger automático al registrarse un usuario en Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_count INTEGER;
  v_assigned_role TEXT;
  v_username TEXT;
BEGIN
  SELECT COUNT(*) INTO v_user_count FROM public.profiles;
  IF v_user_count = 0 THEN
    v_assigned_role := 'admin';
  ELSE
    v_assigned_role := COALESCE(NULLIF(NEW.raw_user_meta_data->>'role', ''), 'comprador');
    IF v_assigned_role NOT IN ('comprador', 'vendedor', 'broker') THEN
      v_assigned_role := 'comprador';
    END IF;
  END IF;

  v_username := NULLIF(
    lower(regexp_replace(COALESCE(NEW.raw_user_meta_data->>'username', ''), '[^a-zA-Z0-9_.-]', '', 'g')),
    ''
  );

  INSERT INTO public.profiles (id, email, username, full_name, phone, avatar_url, bio, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    v_username,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    COALESCE(NEW.raw_user_meta_data->>'bio', ''),
    v_assigned_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 3. CONFIGURACIÓN GENERAL Y CMS DEL SITIO WEB (SINGLETON id = 1)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'Traspasa México',
  logo_url TEXT NOT NULL DEFAULT 'https://daloocomercializadora.com.mx/tradialogo.png',
  primary_color TEXT NOT NULL DEFAULT '#0F1014',
  accent_color TEXT NOT NULL DEFAULT '#F6710C',
  contact_phone TEXT NOT NULL DEFAULT '+52 (55) 4182-9033',
  whatsapp_number TEXT NOT NULL DEFAULT '525541829033',
  contact_email TEXT NOT NULL DEFAULT 'contacto@traspasa.com.mx',
  office_address TEXT NOT NULL DEFAULT 'Paseo de la Reforma 483, Cuauhtémoc, CDMX',
  office_hours TEXT NOT NULL DEFAULT 'Lunes a Viernes 9:00 - 19:00 hrs',
  footer_bio TEXT NOT NULL DEFAULT '',
  footer_disclaimer TEXT NOT NULL DEFAULT '',
  hero_badge TEXT NOT NULL DEFAULT 'Traspaso Comercial Seguro en México',
  hero_sub_badge TEXT NOT NULL DEFAULT 'Auditado legal y financieramente',
  hero_title_line1 TEXT NOT NULL DEFAULT 'Encuentra y Traspasa',
  hero_title_highlight TEXT NOT NULL DEFAULT 'Negocios en Marcha',
  hero_title_line2 TEXT NOT NULL DEFAULT 'con Flujo Comprobado',
  hero_subtitle TEXT NOT NULL DEFAULT '',
  hero_image_url TEXT NOT NULL DEFAULT '/src/assets/images/hero_traspasos_mexico_1794418591574.jpg',
  hero_use_slider BOOLEAN NOT NULL DEFAULT TRUE,
  hero_slides JSONB NOT NULL DEFAULT '[]'::jsonb,
  hero_trust_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  section_visibility JSONB NOT NULL DEFAULT '{}'::jsonb,
  contact_phones JSONB NOT NULL DEFAULT '[]'::jsonb,
  contact_emails JSONB NOT NULL DEFAULT '[]'::jsonb,
  contact_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  whatsapp_widget JSONB NOT NULL DEFAULT '{}'::jsonb,
  forms_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  how_it_works_badge TEXT NOT NULL DEFAULT 'Garantía de Transparencia Jurídica',
  how_it_works_title TEXT NOT NULL DEFAULT 'Cómo Funciona el Traspaso Seguro',
  how_it_works_subtitle TEXT NOT NULL DEFAULT '',
  how_it_works_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  how_it_works_banner_title TEXT NOT NULL DEFAULT '',
  how_it_works_banner_desc TEXT NOT NULL DEFAULT '',
  dual_cta JSONB NOT NULL DEFAULT '{}'::jsonb,
  platform_metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
  privacy_policy TEXT NOT NULL DEFAULT '',
  terms_of_service TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migración segura si site_settings ya existía
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS office_hours TEXT NOT NULL DEFAULT 'Lunes a Viernes 9:00 - 19:00 hrs';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS hero_use_slider BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS hero_slides JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS section_visibility JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_phones JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_emails JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_links JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS social_links JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS whatsapp_widget JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS forms_config JSONB NOT NULL DEFAULT '{}'::jsonb;

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 4. CATEGORÍAS / GIROS COMERCIALES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Store',
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 5. CATÁLOGO DE TRASPASOS DE NEGOCIOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.traspasos (
  id TEXT PRIMARY KEY,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  category_label TEXT NOT NULL,
  price NUMERIC(14, 2) NOT NULL DEFAULT 0,
  monthly_rent NUMERIC(14, 2) NOT NULL DEFAULT 0,
  monthly_sales NUMERIC(14, 2) NOT NULL DEFAULT 0,
  estimated_profit NUMERIC(14, 2) NOT NULL DEFAULT 0,
  profit_margin NUMERIC(6, 2) NOT NULL DEFAULT 0,
  area_sq_meters NUMERIC(10, 2) NOT NULL DEFAULT 0,
  employees_count INTEGER NOT NULL DEFAULT 0,
  business_age_years INTEGER NOT NULL DEFAULT 0,
  roi_months INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL,
  city_or_municipality TEXT NOT NULL,
  neighborhood TEXT NOT NULL DEFAULT '',
  lat DOUBLE PRECISION NOT NULL DEFAULT 19.4326,
  lng DOUBLE PRECISION NOT NULL DEFAULT -99.1332,
  is_confidential_location BOOLEAN NOT NULL DEFAULT FALSE,
  operation_status TEXT NOT NULL DEFAULT 'activa' CHECK (operation_status IN ('activa', 'cerrado_equipado')),
  status TEXT NOT NULL DEFAULT 'activo' CHECK (status IN ('activo', 'en_revision', 'pausado', 'vendido')),
  included_assets JSONB NOT NULL DEFAULT '[]'::jsonb,
  lease_terms JSONB NOT NULL DEFAULT '{}'::jsonb,
  licenses JSONB NOT NULL DEFAULT '{}'::jsonb,
  reason_for_transfer TEXT NOT NULL DEFAULT '',
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  opportunity_badge BOOLEAN NOT NULL DEFAULT FALSE,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE,
  views_count INTEGER NOT NULL DEFAULT 0,
  leads_count INTEGER NOT NULL DEFAULT 0,
  contact_phone TEXT NOT NULL DEFAULT '',
  seller_name TEXT NOT NULL DEFAULT '',
  seller_type TEXT NOT NULL DEFAULT 'propietario' CHECK (seller_type IN ('propietario', 'broker')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_traspasos_status ON public.traspasos(status);
CREATE INDEX IF NOT EXISTS idx_traspasos_category ON public.traspasos(category);
CREATE INDEX IF NOT EXISTS idx_traspasos_state ON public.traspasos(state);
CREATE INDEX IF NOT EXISTS idx_traspasos_featured ON public.traspasos(featured);
CREATE INDEX IF NOT EXISTS idx_traspasos_owner_id ON public.traspasos(owner_id);

DROP TRIGGER IF EXISTS trg_traspasos_updated_at ON public.traspasos;
CREATE TRIGGER trg_traspasos_updated_at
  BEFORE UPDATE ON public.traspasos
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 6. PROSPECTOS / LEADS (CRM)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id TEXT NOT NULL REFERENCES public.traspasos(id) ON DELETE CASCADE,
  listing_title TEXT NOT NULL,
  buyer_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo', 'contactado', 'en_negociacion', 'cerrado', 'descartado')),
  internal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_listing_id ON public.leads(listing_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);

DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.increment_listing_leads_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.traspasos
  SET leads_count = leads_count + 1
  WHERE id = NEW.listing_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_leads_increment_count ON public.leads;
CREATE TRIGGER trg_leads_increment_count
  AFTER INSERT ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.increment_listing_leads_count();

-- ============================================================================
-- 7. TESTIMONIOS, FAQ, GUÍAS, PLANES, VALUADOR Y FAVORITOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  city TEXT NOT NULL,
  quote TEXT NOT NULL,
  outcome TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  read_time TEXT NOT NULL DEFAULT '5 min lectura',
  summary TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_mxn NUMERIC(12, 2) NOT NULL DEFAULT 0,
  price_label TEXT NOT NULL DEFAULT 'Gratis',
  badge TEXT NOT NULL DEFAULT '',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_highlighted BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.valuation_multipliers (
  category_id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  base_multiplier_months NUMERIC(5, 2) NOT NULL DEFAULT 16,
  liquor_license_bonus NUMERIC(12, 2) NOT NULL DEFAULT 180000
);

CREATE TABLE IF NOT EXISTS public.favorites (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id TEXT NOT NULL REFERENCES public.traspasos(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, listing_id)
);

-- ============================================================================
-- 8. ROW LEVEL SECURITY (RLS) - POLÍTICAS DE SEGURIDAD ESTRICTAS
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.traspasos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.valuation_multipliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_non_role" ON public.profiles;
CREATE POLICY "profiles_update_own_non_role" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- SITE SETTINGS
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read" ON public.site_settings FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "site_settings_admin_write" ON public.site_settings;
CREATE POLICY "site_settings_admin_write" ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- CATEGORIES
DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read" ON public.categories FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- TRASPASOS
DROP POLICY IF EXISTS "traspasos_public_read_active" ON public.traspasos;
CREATE POLICY "traspasos_public_read_active" ON public.traspasos
  FOR SELECT USING (status = 'activo' OR owner_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "traspasos_authenticated_insert" ON public.traspasos;
CREATE POLICY "traspasos_authenticated_insert" ON public.traspasos
  FOR INSERT WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() IS NOT NULL
      AND owner_id = auth.uid()
      AND status IN ('en_revision', 'activo')
      AND verified = FALSE
    )
  );

DROP POLICY IF EXISTS "traspasos_owner_update" ON public.traspasos;
CREATE POLICY "traspasos_owner_update" ON public.traspasos
  FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (owner_id = auth.uid() AND verified = (SELECT t.verified FROM public.traspasos t WHERE t.id = traspasos.id))
  );

DROP POLICY IF EXISTS "traspasos_owner_or_admin_delete" ON public.traspasos;
CREATE POLICY "traspasos_owner_or_admin_delete" ON public.traspasos
  FOR DELETE USING (owner_id = auth.uid() OR public.is_admin());

-- LEADS
DROP POLICY IF EXISTS "leads_public_insert" ON public.leads;
CREATE POLICY "leads_public_insert" ON public.leads
  FOR INSERT WITH CHECK (
    length(trim(buyer_name)) >= 2
    AND length(trim(buyer_email)) >= 5
    AND length(trim(message)) >= 5
    AND status = 'nuevo'
  );

DROP POLICY IF EXISTS "leads_select_admin_owner_or_buyer" ON public.leads;
CREATE POLICY "leads_select_admin_owner_or_buyer" ON public.leads
  FOR SELECT USING (
    public.is_admin()
    OR buyer_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.traspasos t
      WHERE t.id = leads.listing_id AND t.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "leads_admin_or_owner_update" ON public.leads;
CREATE POLICY "leads_admin_or_owner_update" ON public.leads
  FOR UPDATE USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.traspasos t
      WHERE t.id = leads.listing_id AND t.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "leads_admin_delete" ON public.leads;
CREATE POLICY "leads_admin_delete" ON public.leads FOR DELETE USING (public.is_admin());

-- CMS TABLES
DROP POLICY IF EXISTS "testimonials_public_read" ON public.testimonials;
CREATE POLICY "testimonials_public_read" ON public.testimonials FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "testimonials_admin_write" ON public.testimonials;
CREATE POLICY "testimonials_admin_write" ON public.testimonials FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "faqs_public_read" ON public.faqs;
CREATE POLICY "faqs_public_read" ON public.faqs FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "faqs_admin_write" ON public.faqs;
CREATE POLICY "faqs_admin_write" ON public.faqs FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "guides_public_read" ON public.guides;
CREATE POLICY "guides_public_read" ON public.guides FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "guides_admin_write" ON public.guides;
CREATE POLICY "guides_admin_write" ON public.guides FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "plans_public_read" ON public.plans;
CREATE POLICY "plans_public_read" ON public.plans FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "plans_admin_write" ON public.plans;
CREATE POLICY "plans_admin_write" ON public.plans FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "valuation_public_read" ON public.valuation_multipliers;
CREATE POLICY "valuation_public_read" ON public.valuation_multipliers FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "valuation_admin_write" ON public.valuation_multipliers;
CREATE POLICY "valuation_admin_write" ON public.valuation_multipliers FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "favorites_own_all" ON public.favorites;
CREATE POLICY "favorites_own_all" ON public.favorites
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 9. STORAGE BUCKET PARA FOTOS (SITIO, SLIDER, CATÁLOGO Y AVATARES DE PERFIL)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'traspasos-media',
  'traspasos-media',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "traspasos_media_public_read" ON storage.objects;
CREATE POLICY "traspasos_media_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'traspasos-media');

DROP POLICY IF EXISTS "traspasos_media_auth_upload" ON storage.objects;
CREATE POLICY "traspasos_media_auth_upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'traspasos-media' AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "traspasos_media_auth_update" ON storage.objects;
CREATE POLICY "traspasos_media_auth_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'traspasos-media' AND (owner = auth.uid() OR public.is_admin()));

DROP POLICY IF EXISTS "traspasos_media_admin_or_owner_delete" ON storage.objects;
CREATE POLICY "traspasos_media_admin_or_owner_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'traspasos-media' AND (owner = auth.uid() OR public.is_admin()));

-- ============================================================================
-- 10. CREACIÓN SEGURA DE CREDENCIALES SOLICITADAS (haroldo90 y admin_1)
-- ============================================================================
DO $$
DECLARE
  v_user RECORD;
  v_uid UUID;
BEGIN
  FOR v_user IN
    SELECT * FROM (VALUES
      ('haroldo90', 'haroldo90@traspasa.app', 'Haroldo Administrador', 'admin', 'Chevropar#1970'),
      ('admin_1',   'admin_1@traspasa.app',   'Administrador Principal', 'admin', 'Chevropar#1970')
    ) AS u(uname, uemail, ufullname, urole, upass)
  LOOP
    SELECT id INTO v_uid FROM auth.users WHERE lower(email) = lower(v_user.uemail);

    IF v_uid IS NULL THEN
      v_uid := gen_random_uuid();

      INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, confirmation_token, recovery_token,
        email_change_token_new, email_change,
        raw_app_meta_data, raw_user_meta_data,
        created_at, updated_at
      ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        v_uid,
        'authenticated',
        'authenticated',
        v_user.uemail,
        extensions.crypt(v_user.upass, extensions.gen_salt('bf')),
        NOW(),
        '', '', '', '',
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('username', v_user.uname, 'full_name', v_user.ufullname, 'role', v_user.urole),
        NOW(), NOW()
      );

      INSERT INTO auth.identities (
        id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
      ) VALUES (
        gen_random_uuid(),
        v_uid,
        v_uid::text,
        jsonb_build_object('sub', v_uid::text, 'email', v_user.uemail),
        'email',
        NOW(), NOW(), NOW()
      )
      ON CONFLICT DO NOTHING;
    ELSE
      UPDATE auth.users
      SET encrypted_password = extensions.crypt(v_user.upass, extensions.gen_salt('bf')),
          email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
          updated_at = NOW()
      WHERE id = v_uid;
    END IF;

    INSERT INTO public.profiles (id, email, username, full_name, role)
    VALUES (v_uid, v_user.uemail, v_user.uname, v_user.ufullname, v_user.urole)
    ON CONFLICT (id) DO UPDATE
      SET username = EXCLUDED.username,
          full_name = EXCLUDED.full_name,
          role = EXCLUDED.role;
  END LOOP;
END $$;

-- ============================================================================
-- 10a. TABLA DE SOLICITUDES DE FORMULARIOS TRADIA (CLASIFICADOS / BUSCADOR / TRASPASO)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.form_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_type TEXT NOT NULL CHECK (form_type IN ('clasificado', 'buscador', 'traspaso')),
  contact_name TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  title_or_business TEXT NOT NULL DEFAULT '',
  zone_or_location TEXT NOT NULL DEFAULT '',
  package_selected TEXT NOT NULL DEFAULT '',
  summary_text TEXT NOT NULL DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo', 'en_seguimiento', 'cerrado', 'descartado')),
  internal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_form_submissions_type ON public.form_submissions(form_type);
CREATE INDEX IF NOT EXISTS idx_form_submissions_status ON public.form_submissions(status);
CREATE INDEX IF NOT EXISTS idx_form_submissions_created_at ON public.form_submissions(created_at DESC);

DROP TRIGGER IF EXISTS trg_form_submissions_updated_at ON public.form_submissions;
CREATE TRIGGER trg_form_submissions_updated_at
  BEFORE UPDATE ON public.form_submissions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.form_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "form_submissions_public_insert" ON public.form_submissions;
CREATE POLICY "form_submissions_public_insert"
  ON public.form_submissions FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "form_submissions_admin_select" ON public.form_submissions;
CREATE POLICY "form_submissions_admin_select"
  ON public.form_submissions FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "form_submissions_admin_update" ON public.form_submissions;
CREATE POLICY "form_submissions_admin_update"
  ON public.form_submissions FOR UPDATE
  USING (public.is_admin());

DROP POLICY IF EXISTS "form_submissions_admin_delete" ON public.form_submissions;
CREATE POLICY "form_submissions_admin_delete"
  ON public.form_submissions FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 10b. PERMISOS EXPLÍCITOS (GRANT) PARA POSTGREST (ROLES ANON Y AUTHENTICATED)
-- Necesario en proyectos Supabase nuevos para evitar error 401 / 42501
-- ("permission denied for table ..."). Todas las tablas siguen protegidas por RLS.
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Permisos de lectura pública y envío de leads/formularios para visitantes (anon)
GRANT SELECT ON TABLE
  public.site_settings,
  public.categories,
  public.traspasos,
  public.testimonials,
  public.faqs,
  public.guides,
  public.plans,
  public.valuation_multipliers
TO anon;

GRANT INSERT ON TABLE public.leads, public.form_submissions TO anon;

-- Permisos completos gobernados por RLS para usuarios autenticados y admins
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Permisos de ejecución para funciones RPC
GRANT EXECUTE ON FUNCTION public.resolve_login_email(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- Permisos por defecto para futuras tablas/secuencias en public
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO anon, authenticated;

-- ============================================================================
-- 11. DATOS INICIALES (SEED DATA) - CONTENIDO CMS + CATÁLOGO MÉXICO
-- ============================================================================
INSERT INTO public.site_settings (
  id, brand_name, logo_url, primary_color, accent_color,
  contact_phone, whatsapp_number, contact_email, office_address, office_hours,
  footer_bio, footer_disclaimer,
  hero_badge, hero_sub_badge, hero_title_line1, hero_title_highlight, hero_title_line2,
  hero_subtitle, hero_image_url, hero_use_slider, hero_slides, hero_trust_points,
  section_visibility, contact_phones, contact_emails, contact_links, social_links, whatsapp_widget,
  how_it_works_badge, how_it_works_title, how_it_works_subtitle,
  how_it_works_steps, how_it_works_banner_title, how_it_works_banner_desc,
  dual_cta, platform_metrics, privacy_policy, terms_of_service
) VALUES (
  1,
  'Traspasa México',
  'https://daloocomercializadora.com.mx/tradialogo.png',
  '#0F1014',
  '#F6710C',
  '+52 (55) 4182-9033',
  '525541829033',
  'contacto@traspasa.com.mx',
  'Paseo de la Reforma 483, Cuauhtémoc, CDMX',
  'Lunes a Viernes 9:00 - 19:00 hrs · Sábados 10:00 - 14:00 hrs',
  'La plataforma de referencia en México para la compra, venta y cesión transparente de negocios en marcha, franquicias y locales equipados. Conectamos propietarios con inversionistas serios.',
  'Traspasa.com es una plataforma publicitaria y tecnológica. Las auditorías contables finales y negociaciones de contratos de arrendamiento son responsabilidad de las partes contratantes.',
  'Traspaso Comercial Seguro en México',
  'Auditado legal y financieramente',
  'Encuentra y Traspasa',
  'Negocios en Marcha',
  'con Flujo Comprobado',
  'La plataforma líder en México para comprar o ceder restaurantes, cafeterías, farmacias, talleres y franquicias operando con contratos, licencias e inventario incluido.',
  '/src/assets/images/hero_traspasos_mexico_1794418591574.jpg',
  TRUE,
  '[
    {
      "id": "slide-1",
      "imageUrl": "/src/assets/images/hero_traspasos_mexico_1794418591574.jpg",
      "badge": "Traspaso Comercial Seguro en México",
      "title": "Encuentra y Traspasa Negocios en Marcha",
      "subtitle": "Restaurantes, cafeterías, farmacias, talleres y franquicias operando con contratos, licencias e inventario incluido.",
      "buttonText": "Explorar Catálogo",
      "buttonAction": "catalog",
      "active": true
    },
    {
      "id": "slide-2",
      "imageUrl": "/src/assets/images/biz_restaurante_terraza_1794418594635.jpg",
      "badge": "Confidencialidad Garantizada",
      "title": "Publica tu Negocio con Máxima Discreción",
      "subtitle": "Conectamos propietarios con inversionistas calificados mediante firma de NDA y asesoría legal.",
      "buttonText": "Publicar mi Traspaso",
      "buttonAction": "publish",
      "active": true
    }
  ]'::jsonb,
  '["Verificación de Licencias y Permisos","Contratos de Cesión Notariados","Ventas y Utilidades Demostrables","Confidencialidad para Propietarios"]'::jsonb,
  '{
    "showHero": true,
    "showQuickCategories": true,
    "showFeaturedListings": true,
    "showRecentListings": true,
    "showDualCta": true,
    "showBuyerCard": true,
    "showSellerCard": true,
    "showHowItWorks": true,
    "showHowItWorksBanner": true,
    "showMetrics": true,
    "showTestimonials": true,
    "showContactSection": true
  }'::jsonb,
  '[{"id":"ph-1","label":"Atención CDMX y Nacional","number":"+52 (55) 4182-9033","active":true}]'::jsonb,
  '[{"id":"em-1","label":"Atención General","email":"contacto@traspasa.com.mx","active":true}]'::jsonb,
  '[{"id":"lk-1","label":"Portal Comercial","url":"https://traspasa.com.mx","active":true}]'::jsonb,
  '[
    {"id":"soc-fb","platform":"facebook","label":"Facebook","url":"https://facebook.com","active":true},
    {"id":"soc-ig","platform":"instagram","label":"Instagram","url":"https://instagram.com","active":true},
    {"id":"soc-li","platform":"linkedin","label":"LinkedIn","url":"https://linkedin.com","active":true}
  ]'::jsonb,
  '{
    "enabled": true,
    "phone": "525541829033",
    "message": "Hola, me gustaría recibir asesoría sobre un traspaso de negocio.",
    "label": "¿Necesitas ayuda? Escríbenos"
  }'::jsonb,
  'Garantía de Transparencia Jurídica',
  'Cómo Funciona el Traspaso Seguro',
  'Eliminamos el riesgo de fraude, vicios ocultos o cancelaciones sorpresivas de arrendamiento. Guiamos cada paso con rigor jurídico y comercial.',
  '[
    {"num":"01","title":"Auditoría & Valuación","desc":"Analizamos las ventas reales demostrables, estados de cuenta, vigencia de permisos ante alcaldía/municipio y condiciones del contrato de arrendamiento.","active":true},
    {"num":"02","title":"Acuerdo Confidencial & Due Diligence","desc":"Firma de NDA previo a inspección para proteger la identidad del negocio. El comprador revisa a detalle el inventario físico, facturas de maquinaria y cartera.","active":true},
    {"num":"03","title":"Visto Bueno de Arrendamiento","desc":"Gestión formal ante el propietario del inmueble para la sustitución de arrendatario o firma de nuevo contrato a largo plazo con condiciones claras.","active":true},
    {"num":"04","title":"Contrato de Cesión & Entrega Notariada","desc":"Firma de contrato mercantil de cesión de derechos con inventario notariado. Entrega de llaves y acompañamiento técnico para una transición sin pausa de ventas.","active":true}
  ]'::jsonb,
  '¿Necesitas Contrato Tipo de Traspaso o Asesoría Notarial?',
  'Ponemos a tu disposición machotes certificados de cesión de derechos mercantiles y revisión de pólizas de arrendamiento.',
  '{
    "buyerBadge":"Para Inversionistas & Emprendedores",
    "buyerTitle":"Busco un Negocio en Marcha con Flujo de Clientes",
    "buyerDesc":"Empieza a facturar desde el día 1. Adquiere puntos comerciales consolidados con licencias vigentes, personal capacitado y proveedores ya negociados.",
    "buyerBullets":["Filtros por margen de utilidad y ventas mensuales auditables","Negocios en CDMX, Guadalajara, Monterrey, Querétaro y más","Contacto directo con propietarios y brokers certificados"],
    "buyerButton":"Explorar Catálogo Completo",
    "sellerBadge":"Para Propietarios & Dueños de Negocio",
    "sellerTitle":"Quiero Traspasar mi Negocio al Mejor Valor de Mercado",
    "sellerDesc":"Recupera tu inversión en instalaciones, mobiliario y clientela. Publica de forma 100% confidencial protegiendo a tus empleados y proveedores.",
    "sellerBullets":["Modo de máxima confidencialidad con firma de NDA","Más de 35,000 compradores e inversionistas activos cada mes","Publicación básica sin costo inicial y paquetes de visibilidad"],
    "sellerButton":"Publicar mi Traspaso Ahora"
  }'::jsonb,
  '[
    {"value":"+1,480","label":"Negocios y Puntos Listados","desc":"En las 32 entidades federativas","active":true},
    {"value":"890+","label":"Traspasos Concluidos con Éxito","desc":"Con contratos mercantiles seguros","active":true},
    {"value":"38 días","label":"Tiempo Promedio de Cierre","desc":"Desde publicación hasta traspaso","active":true},
    {"value":"$1.4M","label":"Ticket Promedio de Inversión","desc":"En pesos mexicanos (MXN)","active":true}
  ]'::jsonb,
  E'En cumplimiento con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) y su Reglamento, Traspasa México S.A.P.I. de C.V., con domicilio en Ciudad de México, es el responsable del tratamiento y salvaguarda de sus datos personales.\n\n1. Finalidades del Tratamiento de Datos\nLos datos recabados (nombre, teléfono de WhatsApp, correo electrónico, comprobantes de titularidad o identificación) son tratados con las finalidades de: (a) Enlazar a compradores y vendedores de traspasos comerciales; (b) Validar la autenticidad documental de los anuncios con insignia de Verificado; (c) Generar los enlaces y mensajes cifrados de contacto; (d) Emisión de Comprobantes Fiscales Digitales por Internet (CFDI).\n\n2. Protección de Confidencialidad Comercial\nProtegemos la confidencialidad de los negocios inscritos en Modo Confidencial, reteniendo la divulgación de ubicaciones exactas hasta la confirmación de interés legítimo.\n\n3. Derechos ARCO\nUsted tiene derecho de Acceder, Rectificar, Cancelar u Oponerse al tratamiento de sus datos personales enviando una solicitud a privacidad@traspasa.com.mx.',
  E'El acceso y uso de la plataforma constituye la aceptación de estos términos y condiciones.\n\n1. Naturaleza de la Plataforma\nActuamos como un portal digital publicitario y de enlace entre partes interesadas en la cesión mercantil de puntos de venta y negocios en marcha. La información financiera mostrada es proporcionada bajo protesta de decir verdad por cada vendedor o broker acreditado.\n\n2. Deber de Auditoría (Due Diligence)\nExhortamos a todo comprador a realizar una auditoría contable y jurídica independiente antes de realizar cualquier entrega de anticipos económicos, así como validar la vigencia formal del contrato de arrendamiento.\n\n3. Deslinde Financiero\nNo asumimos responsabilidad directa por el éxito operacional futuro del establecimiento adquirido ni por divergencias contables no reflejadas durante el proceso de Due Diligence privado.'
)
ON CONFLICT (id) DO NOTHING;

-- Asegurar defaults si la fila 1 ya existía previamente con columnas vacías
UPDATE public.site_settings
SET
  section_visibility = CASE WHEN section_visibility = '{}'::jsonb THEN '{
    "showHero": true,
    "showQuickCategories": true,
    "showFeaturedListings": true,
    "showRecentListings": true,
    "showDualCta": true,
    "showBuyerCard": true,
    "showSellerCard": true,
    "showHowItWorks": true,
    "showHowItWorksBanner": true,
    "showMetrics": true,
    "showTestimonials": true,
    "showContactSection": true
  }'::jsonb ELSE section_visibility END,
  hero_slides = CASE WHEN hero_slides = '[]'::jsonb THEN '[
    {
      "id": "slide-1",
      "imageUrl": "/src/assets/images/hero_traspasos_mexico_1794418591574.jpg",
      "badge": "Traspaso Comercial Seguro en México",
      "title": "Encuentra y Traspasa Negocios en Marcha",
      "subtitle": "Restaurantes, cafeterías, farmacias, talleres y franquicias operando con contratos, licencias e inventario incluido.",
      "buttonText": "Explorar Catálogo",
      "buttonAction": "catalog",
      "active": true
    },
    {
      "id": "slide-2",
      "imageUrl": "/src/assets/images/biz_restaurante_terraza_1794418594635.jpg",
      "badge": "Confidencialidad Garantizada",
      "title": "Publica tu Negocio con Máxima Discreción",
      "subtitle": "Conectamos propietarios con inversionistas calificados mediante firma de NDA y asesoría legal.",
      "buttonText": "Publicar mi Traspaso",
      "buttonAction": "publish",
      "active": true
    }
  ]'::jsonb ELSE hero_slides END,
  contact_phones = CASE WHEN contact_phones = '[]'::jsonb THEN '[{"id":"ph-1","label":"Atención CDMX y Nacional","number":"+52 (55) 4182-9033","active":true}]'::jsonb ELSE contact_phones END,
  contact_emails = CASE WHEN contact_emails = '[]'::jsonb THEN '[{"id":"em-1","label":"Atención General","email":"contacto@traspasa.com.mx","active":true}]'::jsonb ELSE contact_emails END,
  contact_links = CASE WHEN contact_links = '[]'::jsonb THEN '[{"id":"lk-1","label":"Portal Comercial","url":"https://traspasa.com.mx","active":true}]'::jsonb ELSE contact_links END,
  social_links = CASE WHEN social_links = '[]'::jsonb THEN '[
    {"id":"soc-fb","platform":"facebook","label":"Facebook","url":"https://facebook.com","active":true},
    {"id":"soc-ig","platform":"instagram","label":"Instagram","url":"https://instagram.com","active":true},
    {"id":"soc-li","platform":"linkedin","label":"LinkedIn","url":"https://linkedin.com","active":true}
  ]'::jsonb ELSE social_links END,
  whatsapp_widget = CASE WHEN whatsapp_widget = '{}'::jsonb THEN '{
    "enabled": true,
    "phone": "525541829033",
    "message": "Hola, me gustaría recibir asesoría sobre un traspaso de negocio.",
    "label": "¿Necesitas ayuda? Escríbenos"
  }'::jsonb ELSE whatsapp_widget END
WHERE id = 1;

-- Categorías / Giros
INSERT INTO public.categories (id, label, icon, sort_order, active) VALUES
  ('restaurantes', 'Restaurantes y Bares', 'UtensilsCrossed', 1, TRUE),
  ('cafeterias', 'Cafeterías y Panaderías', 'Coffee', 2, TRUE),
  ('talleres', 'Servicios Automotrices', 'Wrench', 3, TRUE),
  ('farmacias', 'Farmacias y Salud', 'Pill', 4, TRUE),
  ('abarrotes', 'Tiendas de Abarrotes', 'ShoppingBag', 5, TRUE),
  ('franquicias', 'Franquicias Comerciales', 'Building2', 6, TRUE),
  ('belleza_spa', 'Salud, Spas y Barberías', 'Sparkles', 7, TRUE),
  ('retail', 'Retail y Moda', 'Store', 8, TRUE),
  ('servicios', 'Servicios Profesionales', 'Briefcase', 9, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Planes de publicación
INSERT INTO public.plans (id, name, price_mxn, price_label, badge, features, is_highlighted, sort_order, active) VALUES
  ('basico', 'Plan Básico', 0, 'Gratis', '', '["Duración: 30 días","Hasta 3 fotografías","Contacto por formulario"]'::jsonb, FALSE, 1, TRUE),
  ('destacado', 'Destacado Pro', 899, '$899 MXN', 'Más Popular', '["Primeros lugares en su categoría","Enlace directo a WhatsApp","Insignia Verificada incluida","Hasta 15 fotos en alta calidad"]'::jsonb, TRUE, 2, TRUE),
  ('premium', 'Oportunidad Urgente', 1899, '$1,899 MXN', 'Máxima Exposición', '["Portada en Página de Inicio","Etiqueta de Oportunidad Urgente","Renovación semanal automática","Asesoría para contrato tipo de cesión"]'::jsonb, FALSE, 3, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Múltiplos de Valuación
INSERT INTO public.valuation_multipliers (category_id, label, base_multiplier_months, liquor_license_bonus) VALUES
  ('restaurantes', 'Restaurantes y Bares (18 - 24 meses de utilidad)', 18, 180000),
  ('cafeterias', 'Cafeterías y Panaderías (15 - 20 meses de utilidad)', 16, 120000),
  ('talleres', 'Servicios Automotrices (14 - 18 meses)', 15, 0),
  ('farmacias', 'Farmacias y Salud (18 - 24 meses)', 20, 0),
  ('abarrotes', 'Abarrotes y Minisupers (10 - 15 meses)', 12, 95000),
  ('franquicias', 'Franquicias Acreditadas (20 - 28 meses)', 22, 180000),
  ('belleza_spa', 'Spas y Belleza (14 - 19 meses)', 16, 0),
  ('retail', 'Retail y Moda (12 - 16 meses)', 14, 0)
ON CONFLICT (category_id) DO NOTHING;

-- Testimonios iniciales
INSERT INTO public.testimonials (name, role, city, quote, outcome, sort_order)
SELECT v.name, v.role, v.city, v.quote, v.outcome, v.sort_order
FROM (VALUES
  ('Lic. Eduardo Santillán', 'Expropietario de Restaurante Italiano en Roma Norte', 'Ciudad de México', 'Necesitaba traspasar mi restaurante en menos de 2 meses por viaje al extranjero. El modo confidencial evitó alarmar a mi chef y meseros. Conseguí un comprador formal en 28 días.', 'Traspasado en $2,400,000 MXN en 28 días', 1),
  ('Ing. Mariana Valenzuela', 'Inversionista & Nueva Propietaria de Farmacia', 'Guadalajara, Jalisco', 'Adquirí una farmacia en Colonia Americana a través de la plataforma. La auditoría previa de licencias COFEPRIS y el inventario cotejado me dieron certeza total.', 'Operando desde el primer día con 28% de margen', 2),
  ('Mtro. Roberto Cantú', 'Business Broker & Consultor de Franquicias', 'San Pedro Garza García, N.L.', 'Como broker comercial, el panel me permite centralizar la cartera de 12 clientes simultáneamente. Los prospectos que llegan son inversionistas con capital líquido real.', '6 cierres exitosos en el último semestre', 3)
) AS v(name, role, city, quote, outcome, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.testimonials LIMIT 1);

-- FAQs iniciales
INSERT INTO public.faqs (question, answer, sort_order)
SELECT v.question, v.answer, v.sort_order
FROM (VALUES
  ('¿Qué es exactamente el traspaso de un negocio?', 'El traspaso comercial consiste en la cesión de la posesión del local comercial, instalaciones, mobiliario, maquinaria, licencias de funcionamiento, cartera de clientes y contratos con proveedores a cambio de un precio convenido.', 1),
  ('¿Cómo se garantiza que el dueño del inmueble acepte el traspaso del contrato de arrendamiento?', 'Se gestiona el Visto Bueno del Arrendador antes de cualquier pago definitivo mediante un Convenio de Sustitución de Arrendatario o un nuevo Contrato de Arrendamiento por escrito.', 2),
  ('¿Cómo funciona el traspaso de permisos de alcoholes en México?', 'Dependiendo de cada municipio o alcaldía, se tramita el cambio de titular ante Padrón y Licencias o se ceden las acciones de la sociedad mercantil titular de la licencia.', 3),
  ('¿Por qué se utiliza el modo de confidencialidad?', 'La confidencialidad protege al vendedor para evitar alarmar a empleados, proveedores o arrendadores. Solo compradores calificados con NDA reciben la ubicación exacta.', 4)
) AS v(question, answer, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs LIMIT 1);

-- Guías iniciales
INSERT INTO public.guides (title, category, read_time, summary, content, sort_order)
SELECT v.title, v.category, v.read_time, v.summary, v.content, v.sort_order
FROM (VALUES
  ('Guía Definitiva: Cómo Valuar un Negocio en Marcha en México', 'Finanzas & M&A', '6 min lectura', 'Aprende a calcular el múltiplo de EBITDA adecuado para restaurantes, farmacias, talleres y retail.', 'Para valuar correctamente un negocio en marcha en México, analiza los últimos 12 meses de flujo de efectivo neto (EBITDA), súmalo por el múltiplo del giro (12 a 24 meses) y añade el inventario a costo.', 1),
  ('Checklist Legal para Traspasos Comerciales ante Notario y SAT', 'Aspectos Jurídicos', '8 min lectura', 'Los 7 documentos indispensables: Opinión 32-D, no adeudos, fianza de arrendamiento e inventario con fe de hechos.', 'Verifica siempre: 1) Contrato de arrendamiento vigente y anuencia por escrito del arrendador, 2) Licencias municipales y COFEPRIS, 3) Inventario físico notariado, 4) Opinión positiva del SAT e IMSS.', 2),
  ('Modelo de Contrato Tipo de Promesa y Cesión de Derechos Comerciales', 'Contratos & Formatos', '5 min lectura', 'Estructura recomendada de cláusulas de no competencia territorial, vicios ocultos y período de acompañamiento.', 'Todo contrato de cesión debe incluir cláusula de no competencia en un radio mínimo de 2 km durante 24 meses, saneamiento por vicios ocultos y 15 a 30 días de capacitación operativa.', 3)
) AS v(title, category, read_time, summary, content, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.guides LIMIT 1);

-- Catálogo inicial de Traspasos
INSERT INTO public.traspasos (
  id, title, slug, description, category, category_label,
  price, monthly_rent, monthly_sales, estimated_profit, profit_margin,
  area_sq_meters, employees_count, business_age_years, roi_months,
  state, city_or_municipality, neighborhood, lat, lng, is_confidential_location,
  operation_status, status, included_assets, lease_terms, licenses,
  reason_for_transfer, images, verified, featured, opportunity_badge,
  published_at, views_count, leads_count, contact_phone, seller_name, seller_type
) VALUES
(
  'TRP-1092',
  'Cafetería de Especialidad & Panadería Francesa en Roma Norte',
  'cafeteria-especialidad-panaderia-roma-norte-cdmx',
  'Negocio en plena operación con clientela cautiva de alto poder adquisitivo. Punto comercial AAA en esquina sobre calle transitada. Incluye máquina de espresso La Marzocco Linea PB de 2 grupos, molinos Mythos One, horno de convección Rational para panadería, mobiliario de parota y recetas exclusivas.',
  'cafeterias', 'Cafeterías y Panaderías',
  1450000, 42000, 310000, 86000, 27.7,
  110, 6, 4, 17,
  'Ciudad de México', 'Cuauhtémoc', 'Roma Norte', 19.4184, -99.1623, FALSE,
  'activa', 'activo',
  '["Máquina La Marzocco Linea PB 2 Grupos + Molinos Mahlkönig","Horno de convección panadero Rational","Mobiliario completo de parota para 42 comensales","Sistema POS con software TouchBistro","Recetario patentado y capacitación técnica de 30 días"]'::jsonb,
  '{"yearsRemaining":3,"isRenewable":true,"guarantorRequired":"Aval con bien raíz en CDMX o póliza jurídica","securityDepositMonths":2}'::jsonb,
  '{"hasLiquorLicense":false,"hasTradeMark":true,"includesLegalEntity":true,"sanitaryPermits":true}'::jsonb,
  'Socios fundadores mudándose al extranjero por oferta laboral.',
  '["/src/assets/images/biz_cafeteria_artesanal_1794418592963.jpg","/src/assets/images/hero_traspasos_mexico_1794418591574.jpg"]'::jsonb,
  TRUE, TRUE, TRUE, '2026-10-18', 1420, 38, '5541829033', 'Ing. Rodrigo Mendizábal', 'propietario'
),
(
  'TRP-1045',
  'Restaurante Bistro de Autor & Terraza Cocktail Bar en Polanco',
  'restaurante-bistro-terraza-cocktail-bar-polanco',
  'Espectacular restaurante con licencia de vinos y licores vigente (tipo C) y terraza techada para 70 comensales. Cocina industrial de alta gama en acero grado 304, cava climatizada para 350 botellas y facturación auditable demostrable.',
  'restaurantes', 'Restaurantes y Bares',
  3850000, 95000, 780000, 195000, 25.0,
  260, 14, 5, 20,
  'Ciudad de México', 'Miguel Hidalgo', 'Polanco V Sección', 19.4326, -99.1912, TRUE,
  'activa', 'activo',
  '["Licencia de funcionamiento con venta de alcoholes vigente","Cocina industrial completa en acero inoxidable","Cámara de refrigeración walk-in de 16m³","Cava de vinos climatizada y barra de mixología","Traspaso de S.A.P.I. de C.V. limpia de pasivos"]'::jsonb,
  '{"yearsRemaining":5,"isRenewable":true,"guarantorRequired":"Garantía inmobiliaria y póliza de arrendamiento anual","securityDepositMonths":3}'::jsonb,
  '{"hasLiquorLicense":true,"hasTradeMark":true,"includesLegalEntity":true,"sanitaryPermits":true}'::jsonb,
  'Enfoque de inversionistas en desarrollo inmobiliario en Riviera Maya.',
  '["/src/assets/images/biz_restaurante_terraza_1794418594635.jpg","/src/assets/images/hero_traspasos_mexico_1794418591574.jpg"]'::jsonb,
  TRUE, TRUE, FALSE, '2026-10-24', 2840, 64, '5589124401', 'Lic. Claudia Vergara (Business Broker)', 'broker'
),
(
  'TRP-1088',
  'Centro de Detailing Automotriz & Taller Boutique en San Pedro Garza García',
  'detailing-automotriz-taller-boutique-san-pedro-nl',
  'Estudio de estética automotriz y mecánica preventiva de alta gama con contratos vigentes con agencias premium. Piso epóxico, 2 rampas hidráulicas BendPak, iluminación LED hexagonal y cabina climatizada.',
  'talleres', 'Servicios Automotrices',
  1980000, 48000, 410000, 128000, 31.2,
  380, 5, 3, 15,
  'Nuevo León', 'San Pedro Garza García', 'Valle Oriente', 25.6514, -100.3175, FALSE,
  'activa', 'activo',
  '["2 Elevadores hidráulicos BendPak 10,000 lbs","Cabina con filtro HEPA para coating cerámico","Pulidoras Rupes Bigfoot y Flex (8 unidades)","Compresor de tornillo Schulz 15HP","Cartera activa de 620 clientes y 3 agencias"]'::jsonb,
  '{"yearsRemaining":4,"isRenewable":true,"guarantorRequired":"Fianza bancaria o bien raíz en Nuevo León","securityDepositMonths":2}'::jsonb,
  '{"hasLiquorLicense":false,"hasTradeMark":true,"includesLegalEntity":false,"sanitaryPermits":true}'::jsonb,
  'Jubilación del socio técnico fundador tras 30 años en el ramo.',
  '["/src/assets/images/biz_taller_detailing_1794418593840.jpg"]'::jsonb,
  TRUE, TRUE, TRUE, '2026-11-01', 1930, 42, '8114920038', 'Ing. Mauricio Garza Sada', 'propietario'
),
(
  'TRP-1019',
  'Farmacia de Cadena & Wellness Store en Colonia Americana, Guadalajara',
  'farmacia-cadena-wellness-store-colonia-americana-gdl',
  'Farmacia con permisos COFEPRIS en regla para medicamentos controlados, suplementos y dermocosmética. Incluye inventario a costo de $650,000 MXN y software farmacéutico certificado.',
  'farmacias', 'Farmacias y Salud',
  1750000, 35000, 380000, 98000, 25.8,
  140, 4, 6, 18,
  'Jalisco', 'Guadalajara', 'Colonia Americana', 20.6728, -103.3644, FALSE,
  'activa', 'activo',
  '["Inventario a valor de costo de $650,000 MXN incluido","Licencia sanitaria COFEPRIS vigente","Refrigerador farmacéutico certificado para cadena de frío","Sistema POS Pharmax con 18,000 códigos","Circuito cerrado de 8 cámaras IP"]'::jsonb,
  '{"yearsRemaining":3,"isRenewable":true,"guarantorRequired":"Aval con escritura libre de gravamen en Jalisco","securityDepositMonths":2}'::jsonb,
  '{"hasLiquorLicense":false,"hasTradeMark":true,"includesLegalEntity":true,"sanitaryPermits":true}'::jsonb,
  'Disolución amigable de sociedad por cambio de giro.',
  '["/src/assets/images/biz_farmacia_bienestar_1794418595658.jpg"]'::jsonb,
  TRUE, FALSE, TRUE, '2026-10-30', 1670, 29, '3318294410', 'Dra. Marcela Orozco', 'propietario'
),
(
  'TRP-1033',
  'Franquicia de Alitas & Sports Bar Acreditada en Juriquilla, Querétaro',
  'franquicia-alitas-sports-bar-juriquilla-queretaro',
  'Franquicia reconocida a nivel nacional con más de 80 sucursales. Operación sistematizada en plaza comercial de primer nivel, 12 pantallas 4K y sistema draft de cerveza.',
  'franquicias', 'Franquicias Comerciales',
  2400000, 55000, 520000, 125000, 24.0,
  210, 9, 4, 19,
  'Querétaro', 'Querétaro', 'Juriquilla Santa Fe', 20.7022, -100.4431, FALSE,
  'activa', 'activo',
  '["Derecho de franquicia pagado por 6 años restantes","Licencia de alcohol vigente","Cocina industrial con freidoras Pitco","12 Pantallas Smart TV 65 pulgadas y audio Bose","Mobiliario para 110 comensales"]'::jsonb,
  '{"yearsRemaining":4,"isRenewable":true,"guarantorRequired":"Fianza o pagarés avalados","securityDepositMonths":2}'::jsonb,
  '{"hasLiquorLicense":true,"hasTradeMark":true,"includesLegalEntity":true,"sanitaryPermits":true}'::jsonb,
  'El franquiciatario requiere liquidez para proyecto energético.',
  '["/src/assets/images/biz_restaurante_terraza_1794418594635.jpg"]'::jsonb,
  TRUE, TRUE, FALSE, '2026-11-04', 2100, 51, '4421903348', 'Mtro. Héctor Villarreal', 'propietario'
),
(
  'TRP-1051',
  'Supermercado de Abarrotes & Delicatessen Gourmet en Coyoacán',
  'supermercado-abarrotes-delicatessen-coyoacan-cdmx',
  'Tradicional tienda de conveniencia modernizada con sección gourmet, quesos finos y vinos de mesa. Flujo continuo de más de 600 clientes diarios.',
  'abarrotes', 'Tiendas de Abarrotes',
  980000, 28000, 450000, 74000, 16.4,
  160, 4, 8, 13,
  'Ciudad de México', 'Coyoacán', 'Del Carmen', 19.3512, -99.1620, FALSE,
  'activa', 'activo',
  '["Inventario base valorado en $320,000 MXN","4 Vitrinas refrigeradas Torrey","2 Islas de congeladores panorámicos","2 Cajas de cobro con lectores y básculas digitales","Contratos con Bimbo, Coca-Cola, Lala y Sigma"]'::jsonb,
  '{"yearsRemaining":2,"isRenewable":true,"guarantorRequired":"Obligado solidario con propiedad en zona metropolitana","securityDepositMonths":2}'::jsonb,
  '{"hasLiquorLicense":true,"hasTradeMark":false,"includesLegalEntity":false,"sanitaryPermits":true}'::jsonb,
  'Retiro de propietarios tras 8 años de operación exitosa.',
  '["/src/assets/images/biz_farmacia_bienestar_1794418595658.jpg"]'::jsonb,
  TRUE, FALSE, TRUE, '2026-10-28', 1180, 33, '5523901184', 'Don Aurelio Cárdenas', 'propietario'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- CÓMO CAMBIAR EL ROL DE CUALQUIER USUARIO EN SUPABASE:
-- Opción 1: Supabase -> Table Editor -> profiles -> edita la columna "role"
--           Valores permitidos: 'admin', 'broker', 'vendedor', 'comprador'
-- Opción 2: Ejecuta en SQL Editor:
-- UPDATE public.profiles SET role = 'admin' WHERE username = 'haroldo90';
-- ============================================================================
