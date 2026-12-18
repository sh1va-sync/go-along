class Vehicles1797379204000 {
  name = 'Vehicles1797379204000';

  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE core.vehicles (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        owner_id uuid NOT NULL REFERENCES core.user_profiles(user_id) ON DELETE RESTRICT,
        manufacturer text NOT NULL CHECK (char_length(btrim(manufacturer)) BETWEEN 1 AND 60),
        model text NOT NULL CHECK (char_length(btrim(model)) BETWEEN 1 AND 60),
        manufacturing_year smallint NOT NULL CHECK (manufacturing_year BETWEEN 1886 AND 9999),
        colour text NOT NULL CHECK (char_length(btrim(colour)) BETWEEN 1 AND 40),
        registration_number text NOT NULL CHECK (registration_number ~ '^[A-Z0-9]{2,20}$'),
        vehicle_type text NOT NULL CHECK (vehicle_type IN ('hatchback', 'sedan', 'suv', 'mpv', 'van', 'other')),
        passenger_capacity smallint NOT NULL CHECK (passenger_capacity BETWEEN 1 AND 8),
        air_conditioning boolean NOT NULL,
        is_default boolean NOT NULL DEFAULT false,
        verification_status text NOT NULL DEFAULT 'unverified'
          CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
        deleted_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CHECK (deleted_at IS NULL OR NOT is_default),
        UNIQUE (id, owner_id)
      );
      CREATE UNIQUE INDEX vehicles_owner_registration_idx ON core.vehicles (owner_id, registration_number)
        WHERE deleted_at IS NULL;
      CREATE UNIQUE INDEX vehicles_owner_default_idx ON core.vehicles (owner_id)
        WHERE deleted_at IS NULL AND is_default;
      CREATE INDEX vehicles_owner_listing_idx ON core.vehicles (owner_id, created_at, id)
        WHERE deleted_at IS NULL;

      CREATE TABLE core.vehicle_photos (
        vehicle_id uuid PRIMARY KEY REFERENCES core.vehicles(id) ON DELETE CASCADE,
        jpeg bytea NOT NULL CHECK (octet_length(jpeg) BETWEEN 1 AND 524288),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TRIGGER vehicles_touch BEFORE UPDATE ON core.vehicles
        FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at();
      CREATE TRIGGER vehicle_photos_touch BEFORE UPDATE ON core.vehicle_photos
        FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at();

      -- The ride lifecycle owns these rows in the same transaction as publishing or ending a ride.
      CREATE TABLE mobility.vehicle_ride_commitments (
        ride_id uuid PRIMARY KEY,
        vehicle_id uuid NOT NULL,
        driver_id uuid NOT NULL,
        offered_seats smallint NOT NULL CHECK (offered_seats BETWEEN 1 AND 8),
        FOREIGN KEY (vehicle_id, driver_id) REFERENCES core.vehicles(id, owner_id) ON DELETE RESTRICT
      );
      CREATE INDEX vehicle_ride_commitments_vehicle_idx ON mobility.vehicle_ride_commitments (vehicle_id);

      CREATE FUNCTION mobility.check_vehicle_ride_commitment() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        -- A row write serializes commitment creation against vehicle removal and capacity edits.
        UPDATE core.vehicles SET updated_at = now()
        WHERE id = NEW.vehicle_id AND owner_id = NEW.driver_id AND deleted_at IS NULL
          AND passenger_capacity >= NEW.offered_seats;
        IF NOT FOUND THEN
          RAISE EXCEPTION 'Vehicle is unavailable or has insufficient passenger capacity'
            USING ERRCODE = '23514', CONSTRAINT = 'ride_vehicle_eligible';
        END IF;
        RETURN NEW;
      END;
      $$;
      CREATE TRIGGER vehicle_ride_commitment_check BEFORE INSERT OR UPDATE ON mobility.vehicle_ride_commitments
        FOR EACH ROW EXECUTE FUNCTION mobility.check_vehicle_ride_commitment();

      CREATE FUNCTION core.protect_committed_vehicle() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM mobility.vehicle_ride_commitments
          WHERE vehicle_id = OLD.id AND (NEW.deleted_at IS NOT NULL OR offered_seats > NEW.passenger_capacity)
        ) THEN
          RAISE EXCEPTION 'Vehicle is committed to an active or upcoming ride'
            USING ERRCODE = '23514', CONSTRAINT = 'vehicle_ride_commitment_protection';
        END IF;
        RETURN NEW;
      END;
      $$;
      CREATE TRIGGER vehicles_commitment_check BEFORE UPDATE OF deleted_at, passenger_capacity ON core.vehicles
        FOR EACH ROW EXECUTE FUNCTION core.protect_committed_vehicle();
    `);
  }

  async down() {
    throw new Error('Vehicle rollback requires a reviewed data preservation plan.');
  }
}

module.exports = { Vehicles1797379204000 };
