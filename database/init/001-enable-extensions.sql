-- Runs only when Docker initializes a new goAlong database volume.
-- Application schema changes belong in versioned TypeORM migrations.
CREATE EXTENSION IF NOT EXISTS postgis;
