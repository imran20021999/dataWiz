CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  country TEXT NOT NULL,
  signups INTEGER NOT NULL,
  revenue NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO users (email, country, signups, revenue)
VALUES
  ('a@example.com', 'US', 120, 5400.00),
  ('b@example.com', 'IN', 90, 3200.00),
  ('c@example.com', 'UK', 75, 2950.00),
  ('d@example.com', 'DE', 63, 2600.00)
ON CONFLICT DO NOTHING;
