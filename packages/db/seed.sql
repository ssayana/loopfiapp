-- Seed defaults for LoopFI Innovation Lab Inc
INSERT INTO platform_settings (
  default_lead_carry_pct,
  default_exit_carry_pct,
  premium_monthly_price_usd,
  annual_free_months,
  primary_payment_provider,
  enable_kyc
) VALUES (2.00, 12.00, 19.99, 2, 'PAYVELA', FALSE);

INSERT INTO master_countries (code, name, is_active) VALUES
  ('AU', 'Australia', TRUE),
  ('CA', 'Canada', TRUE),
  ('DE', 'Germany', FALSE),
  ('IN', 'India', TRUE),
  ('SG', 'Singapore', TRUE),
  ('GB', 'United Kingdom', TRUE),
  ('US', 'United States', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO master_professions (name, is_active) VALUES
  ('Angel Investor', TRUE),
  ('Physician / Surgeon', TRUE),
  ('Private Equity Partner', TRUE),
  ('Startup Founder', TRUE),
  ('Tech Executive', TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO master_business_statuses (name, is_active) VALUES
  ('Growth Revenue', TRUE),
  ('Ideation', TRUE),
  ('MVP Ready', TRUE),
  ('Pre-Revenue', TRUE),
  ('Steady Revenues', TRUE)
ON CONFLICT (name) DO NOTHING;
