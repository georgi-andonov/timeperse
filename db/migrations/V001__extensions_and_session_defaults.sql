-- V001: database-level setup.
--
-- pg_trgm: trigram matching, used later for fuzzy city search
-- ("tromso" -> "Tromsø", "new yrok" -> "New York") with a GIN index.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- unaccent: lets search ignore diacritics (ø, é, ü ...).
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Rule: the database speaks UTC. All timestamptz values are stored as UTC
-- internally anyway; this makes *displayed* values UTC too, so nobody
-- mistakes server-local time for user-local time.
DO $$
BEGIN
  EXECUTE format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'UTC');
END
$$;
