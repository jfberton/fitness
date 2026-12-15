-- ============================================================================
-- 0005_nutrition_seed_and_rls.sql
-- Sprint 1.4: Hardening RLS en nutrición + Catálogo base de 60 alimentos en español
-- ============================================================================

-- 1. Slug único e índices de búsqueda en foods
ALTER TABLE public.foods
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;

CREATE INDEX IF NOT EXISTS idx_foods_equivalent_group ON public.foods(equivalent_group);
CREATE INDEX IF NOT EXISTS idx_foods_name_search ON public.foods(LOWER(name));

-- 2. Endurecimiento RLS (Reglas #12 y #13)
-- Ningún usuario puede editar o borrar alimentos/recetas globales
DROP POLICY IF EXISTS "foods_manage_own" ON public.foods;
CREATE POLICY "foods_manage_own" ON public.foods
  FOR ALL
  USING (is_global = FALSE AND created_by = auth.uid())
  WITH CHECK (is_global = FALSE AND created_by = auth.uid());

DROP POLICY IF EXISTS "recipes_manage_own" ON public.recipes;
CREATE POLICY "recipes_manage_own" ON public.recipes
  FOR ALL
  USING (is_global = FALSE AND created_by = auth.uid())
  WITH CHECK (is_global = FALSE AND created_by = auth.uid());

-- Solo nutriólogo con vínculo activo ('nutrition') puede crear/editar planes para un paciente
DROP POLICY IF EXISTS "nutrition_plans_manage_nutritionist" ON public.nutrition_plans;
CREATE POLICY "nutrition_plans_insert_nutritionist" ON public.nutrition_plans
  FOR INSERT
  WITH CHECK (
    auth.uid() = nutritionist_id
    AND public.has_active_link(client_id, auth.uid(), 'nutrition')
  );

CREATE POLICY "nutrition_plans_update_nutritionist" ON public.nutrition_plans
  FOR UPDATE
  USING (
    auth.uid() = nutritionist_id
    AND public.has_active_link(client_id, auth.uid(), 'nutrition')
  )
  WITH CHECK (
    auth.uid() = nutritionist_id
    AND public.has_active_link(client_id, auth.uid(), 'nutrition')
  );

CREATE POLICY "nutrition_plans_delete_nutritionist" ON public.nutrition_plans
  FOR DELETE
  USING (auth.uid() = nutritionist_id);

-- 3. Catálogo global inicial: 60 alimentos comunes en español con macros reales
INSERT INTO public.foods (
  slug, is_global, name, equivalent_group, serving_size_g,
  calories_kcal, protein_g, carbs_g, fat_g, fiber_g
) VALUES
  -- PROTEÍNA MAGRA (12)
  ('pechuga-pollo-cocida', TRUE, 'Pechuga de pollo a la plancha', 'proteina_magra', 100, 165, 31.0, 0.0, 3.6, 0.0),
  ('pechuga-pavo-cocida', TRUE, 'Pechuga de pavo cocida', 'proteina_magra', 100, 135, 29.0, 0.0, 1.5, 0.0),
  ('clara-de-huevo', TRUE, 'Clara de huevo (3 piezas)', 'proteina_magra', 100, 52, 10.9, 0.7, 0.2, 0.0),
  ('huevo-entero', TRUE, 'Huevo entero (1 pieza grande)', 'proteina_magra', 50, 72, 6.3, 0.4, 4.8, 0.0),
  ('atun-en-agua', TRUE, 'Atún en agua escurrido', 'proteina_magra', 100, 116, 25.5, 0.0, 0.8, 0.0),
  ('salmon-fresco', TRUE, 'Salmón a la plancha', 'proteina_magra', 100, 208, 20.4, 0.0, 13.4, 0.0),
  ('filete-tilapia', TRUE, 'Filete de tilapia', 'proteina_magra', 100, 128, 26.2, 0.0, 2.7, 0.0),
  ('carne-magra-res', TRUE, 'Carne magra de res (bistec / molida 95/5)', 'proteina_magra', 100, 171, 26.1, 0.0, 6.8, 0.0),
  ('lomo-de-cerdo', TRUE, 'Lomo de cerdo magro', 'proteina_magra', 100, 143, 26.0, 0.0, 3.5, 0.0),
  ('tofu-firme', TRUE, 'Tofu firme', 'proteina_magra', 100, 144, 15.8, 2.8, 8.7, 2.3),
  ('queso-panela', TRUE, 'Queso panela', 'proteina_magra', 40, 98, 7.6, 1.2, 7.0, 0.0),
  ('proteina-whey', TRUE, 'Proteína en polvo (1 scoop)', 'proteina_magra', 30, 120, 24.0, 2.0, 1.5, 0.0),

  -- CEREAL SIN GRASA / LEGUMINOSAS (12)
  ('avena-hojuelas', TRUE, 'Avena en hojuelas cruda', 'cereal_sin_grasa', 40, 156, 5.4, 27.0, 2.8, 4.2),
  ('arroz-blanco-cocido', TRUE, 'Arroz blanco cocido', 'cereal_sin_grasa', 100, 130, 2.7, 28.2, 0.3, 0.4),
  ('arroz-integral-cocido', TRUE, 'Arroz integral cocido', 'cereal_sin_grasa', 100, 112, 2.6, 23.5, 0.9, 1.8),
  ('tortilla-de-maiz', TRUE, 'Tortilla de maíz (1 pieza)', 'cereal_sin_grasa', 30, 64, 1.7, 13.4, 0.8, 1.9),
  ('pan-integral', TRUE, 'Pan integral de caja (1 rebanada)', 'cereal_sin_grasa', 30, 74, 3.2, 13.2, 1.1, 2.1),
  ('papa-cocida', TRUE, 'Papa cocida sin cáscara', 'cereal_sin_grasa', 100, 87, 1.9, 20.1, 0.1, 1.8),
  ('camote-cocido', TRUE, 'Camote cocido / asado', 'cereal_sin_grasa', 100, 90, 2.0, 20.7, 0.2, 3.3),
  ('pasta-integral-cocida', TRUE, 'Pasta integral cocida', 'cereal_sin_grasa', 100, 124, 5.3, 26.5, 0.5, 3.9),
  ('quinoa-cocida', TRUE, 'Quinoa cocida', 'cereal_sin_grasa', 100, 120, 4.4, 21.3, 1.9, 2.8),
  ('lentejas-cocidas', TRUE, 'Lentejas cocidas', 'cereal_sin_grasa', 100, 116, 9.0, 20.1, 0.4, 7.9),
  ('frijoles-negros-cocidos', TRUE, 'Frijoles negros cocidos', 'cereal_sin_grasa', 100, 132, 8.9, 23.7, 0.5, 8.7),
  ('garbanzos-cocidos', TRUE, 'Garbanzos cocidos', 'cereal_sin_grasa', 100, 164, 8.9, 27.4, 2.6, 7.6),

  -- GRASA SALUDABLE (10)
  ('aguacate-hass', TRUE, 'Aguacate (1/3 de pieza)', 'grasa_saludable', 50, 80, 1.0, 4.3, 7.3, 3.4),
  ('aceite-oliva-ev', TRUE, 'Aceite de oliva extra virgen (1 cdita)', 'grasa_saludable', 5, 44, 0.0, 0.0, 5.0, 0.0),
  ('almendras-naturales', TRUE, 'Almendras naturales (10 piezas)', 'grasa_saludable', 12, 70, 2.5, 2.6, 6.0, 1.5),
  ('nueces-mitades', TRUE, 'Nueces (4 mitades)', 'grasa_saludable', 10, 65, 1.5, 1.4, 6.5, 0.7),
  ('cacahuates-naturales', TRUE, 'Cacahuates naturales tostados', 'grasa_saludable', 14, 82, 3.6, 2.3, 7.0, 1.2),
  ('crema-cacahuate-natural', TRUE, 'Crema de cacahuate sin azúcar (1 cda)', 'grasa_saludable', 16, 94, 4.0, 3.2, 8.0, 1.0),
  ('semillas-chia', TRUE, 'Semillas de chía (1 cda)', 'grasa_saludable', 12, 58, 2.0, 5.0, 3.7, 4.1),
  ('linaza-molida', TRUE, 'Linaza molida (1 cda)', 'grasa_saludable', 10, 53, 1.8, 2.9, 4.2, 2.7),
  ('semillas-girasol', TRUE, 'Semillas de girasol sin sal', 'grasa_saludable', 15, 88, 3.1, 3.0, 7.7, 1.3),
  ('aceitunas-verdes', TRUE, 'Aceitunas verdes o negras (6 piezas)', 'grasa_saludable', 25, 36, 0.3, 1.5, 3.4, 0.8),

  -- VERDURA (12)
  ('espinaca-fresca', TRUE, 'Espinaca fresca', 'verdura', 100, 23, 2.9, 3.6, 0.4, 2.2),
  ('brocoli-cocido', TRUE, 'Brócoli al vapor', 'verdura', 100, 35, 2.4, 7.2, 0.4, 3.3),
  ('calabacita-italiana', TRUE, 'Calabacita italiana', 'verdura', 100, 17, 1.2, 3.1, 0.3, 1.0),
  ('chayote-cocido', TRUE, 'Chayote cocido', 'verdura', 100, 24, 0.6, 5.1, 0.5, 2.8),
  ('jitomate-saladette', TRUE, 'Jitomate / Tomate rojo', 'verdura', 100, 18, 0.9, 3.9, 0.2, 1.2),
  ('pepino-con-cascara', TRUE, 'Pepino fresco', 'verdura', 100, 15, 0.7, 3.6, 0.1, 0.5),
  ('lechuga-orejona', TRUE, 'Lechuga orejona / romana', 'verdura', 100, 17, 1.2, 3.3, 0.3, 2.1),
  ('zanahoria-cruda', TRUE, 'Zanahoria cruda o cocida', 'verdura', 100, 41, 0.9, 9.6, 0.2, 2.8),
  ('pimiento-morron', TRUE, 'Pimiento morrón', 'verdura', 100, 31, 1.0, 6.0, 0.3, 2.1),
  ('nopales-cocidos', TRUE, 'Nopales cocidos', 'verdura', 100, 16, 1.3, 3.3, 0.1, 2.2),
  ('champinones-frescos', TRUE, 'Champiñones frescos', 'verdura', 100, 22, 3.1, 3.3, 0.3, 1.0),
  ('ejotes-cocidos', TRUE, 'Ejotes verdes cocidos', 'verdura', 100, 35, 1.9, 7.9, 0.3, 3.2),

  -- FRUTA (8)
  ('manzana-mediana', TRUE, 'Manzana (1 pieza mediana)', 'fruta', 150, 78, 0.4, 20.7, 0.3, 3.6),
  ('platano-tabasco', TRUE, 'Plátano (1/2 pieza)', 'fruta', 60, 53, 0.7, 13.7, 0.2, 1.6),
  ('fresas-frescas', TRUE, 'Fresas frescas (1 taza)', 'fruta', 150, 48, 1.0, 11.5, 0.5, 3.0),
  ('arandanos-azules', TRUE, 'Arándanos azules (1/2 taza)', 'fruta', 75, 43, 0.6, 10.9, 0.2, 1.8),
  ('papaya-picada', TRUE, 'Papaya picada (1 taza)', 'fruta', 140, 60, 0.7, 15.1, 0.4, 2.4),
  ('naranja-entera', TRUE, 'Naranja mediana (1 pieza)', 'fruta', 130, 61, 1.2, 15.3, 0.2, 3.1),
  ('pera-mediana', TRUE, 'Pera mediana (1 pieza)', 'fruta', 150, 86, 0.5, 22.8, 0.2, 4.6),
  ('mango-ataulfo', TRUE, 'Mango picado (1/2 taza)', 'fruta', 85, 51, 0.7, 12.7, 0.3, 1.4),

  -- LÁCTEO (6)
  ('yogur-griego-natural', TRUE, 'Yogur griego natural sin azúcar', 'lacteo', 150, 90, 15.0, 5.5, 0.5, 0.0),
  ('leche-descremada', TRUE, 'Leche descremada (1 taza)', 'lacteo', 240, 83, 8.3, 12.2, 0.2, 0.0),
  ('leche-semidescremada', TRUE, 'Leche semidescremada (1 taza)', 'lacteo', 240, 102, 8.2, 12.0, 2.4, 0.0),
  ('kefir-natural', TRUE, 'Kéfir natural sin azúcar (1 taza)', 'lacteo', 240, 104, 9.2, 11.6, 2.0, 0.0),
  ('requeson-bajo-grasa', TRUE, 'Requesón bajo en grasa', 'lacteo', 60, 78, 7.5, 2.4, 4.2, 0.0),
  ('queso-cottage', TRUE, 'Queso cottage bajo en grasa', 'lacteo', 100, 81, 11.1, 3.4, 2.3, 0.0)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  equivalent_group = EXCLUDED.equivalent_group,
  serving_size_g = EXCLUDED.serving_size_g,
  calories_kcal = EXCLUDED.calories_kcal,
  protein_g = EXCLUDED.protein_g,
  carbs_g = EXCLUDED.carbs_g,
  fat_g = EXCLUDED.fat_g,
  fiber_g = EXCLUDED.fiber_g;
