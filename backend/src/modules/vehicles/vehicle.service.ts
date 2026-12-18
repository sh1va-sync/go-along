import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { validatedPhoto } from '../../common/photo-upload';
import type { UpdateVehicleDto, VehicleDto, VehicleInputDto, VehicleListDto } from './vehicle.dto';

type VehicleRow = Omit<VehicleDto, 'photoUpdatedAt'> & { photoUpdatedAt: Date | null };
const projection = `v.id, v.manufacturer, v.model, v.manufacturing_year AS "manufacturingYear", v.colour,
  v.registration_number AS "registrationNumber", v.vehicle_type AS "vehicleType",
  v.passenger_capacity AS "passengerCapacity", v.air_conditioning AS "airConditioning",
  v.is_default AS "isDefault", v.verification_status AS "verificationStatus", p.updated_at AS "photoUpdatedAt"`;
const ownVehicles = `FROM core.vehicles v LEFT JOIN core.vehicle_photos p ON p.vehicle_id = v.id
  WHERE v.owner_id = $1 AND v.deleted_at IS NULL`;

function view(row: VehicleRow): VehicleDto {
  return { ...row, photoUpdatedAt: row.photoUpdatedAt?.toISOString() ?? null };
}

function checkYear(year: number): void {
  if (year > new Date().getUTCFullYear() + 1) throw new BadRequestException('Manufacturing year is too far in the future');
}

function vehicleWriteError(error: unknown): never {
  if (error instanceof QueryFailedError) {
    const cause = error.driverError as { constraint?: string };
    if (cause.constraint === 'vehicles_owner_registration_idx') {
      throw new ConflictException('You already have a vehicle with that registration number');
    }
    if (cause.constraint === 'vehicle_ride_commitment_protection') {
      throw new ConflictException('This change conflicts with an active or upcoming ride');
    }
  }
  throw error;
}

@Injectable()
export class VehicleService {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async list(owner: string, limit: number, offset: number): Promise<VehicleListDto> {
    const rows: VehicleRow[] = await this.db.query(
      `SELECT ${projection} ${ownVehicles} ORDER BY v.created_at, v.id LIMIT $2 OFFSET $3`,
      [owner, limit + 1, offset],
    );
    return { items: rows.slice(0, limit).map(view), nextOffset: rows.length > limit ? offset + limit : undefined };
  }

  async get(owner: string, id: string, manager = this.db.manager): Promise<VehicleDto> {
    const [row]: VehicleRow[] = await manager.query(`SELECT ${projection} ${ownVehicles} AND v.id = $2`, [owner, id]);
    if (!row) throw new NotFoundException();
    return view(row);
  }

  private async lockOwner(manager: EntityManager, owner: string): Promise<void> {
    const rows: unknown[] = await manager.query('SELECT user_id FROM core.user_profiles WHERE user_id = $1 FOR NO KEY UPDATE', [owner]);
    if (!rows.length) throw new NotFoundException();
  }

  private async lockVehicle(manager: EntityManager, owner: string, id: string): Promise<void> {
    const rows: unknown[] = await manager.query(
      'SELECT id FROM core.vehicles WHERE owner_id = $1 AND id = $2 AND deleted_at IS NULL FOR UPDATE',
      [owner, id],
    );
    if (!rows.length) throw new NotFoundException();
  }

  async create(owner: string, body: VehicleInputDto): Promise<VehicleDto> {
    checkYear(body.manufacturingYear);
    try {
      return await this.db.transaction(async (manager) => {
        await this.lockOwner(manager, owner);
        const [created]: { id: string }[] = await manager.query(
          `INSERT INTO core.vehicles
             (owner_id, manufacturer, model, manufacturing_year, colour, registration_number, vehicle_type,
              passenger_capacity, air_conditioning, is_default)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,
             NOT EXISTS (SELECT 1 FROM core.vehicles WHERE owner_id = $1 AND deleted_at IS NULL))
           RETURNING id`,
          [owner, body.manufacturer, body.model, body.manufacturingYear, body.colour, body.registrationNumber,
            body.vehicleType, body.passengerCapacity, body.airConditioning],
        );
        if (!created) throw new Error('Vehicle insert returned no row');
        return this.get(owner, created.id, manager);
      });
    } catch (error) {
      vehicleWriteError(error);
    }
  }

  async update(owner: string, id: string, body: UpdateVehicleDto): Promise<VehicleDto> {
    if (!Object.values(body).some((value) => value !== undefined)) throw new BadRequestException('Supply at least one vehicle field');
    if (body.manufacturingYear !== undefined) checkYear(body.manufacturingYear);
    try {
      return await this.db.transaction(async (manager) => {
        await this.lockVehicle(manager, owner, id);
        await manager.query(
          `UPDATE core.vehicles SET
             verification_status = CASE WHEN ROW(manufacturer, model, manufacturing_year, registration_number, vehicle_type)
               IS DISTINCT FROM ROW(coalesce($3, manufacturer), coalesce($4, model), coalesce($5, manufacturing_year),
                 coalesce($7, registration_number), coalesce($8, vehicle_type))
               THEN 'unverified' ELSE verification_status END,
             manufacturer = coalesce($3, manufacturer), model = coalesce($4, model),
             manufacturing_year = coalesce($5, manufacturing_year), colour = coalesce($6, colour),
             registration_number = coalesce($7, registration_number), vehicle_type = coalesce($8, vehicle_type),
             passenger_capacity = coalesce($9, passenger_capacity), air_conditioning = coalesce($10, air_conditioning)
           WHERE owner_id = $1 AND id = $2`,
          [owner, id, body.manufacturer, body.model, body.manufacturingYear, body.colour, body.registrationNumber,
            body.vehicleType, body.passengerCapacity, body.airConditioning],
        );
        return this.get(owner, id, manager);
      });
    } catch (error) {
      vehicleWriteError(error);
    }
  }

  async setDefault(owner: string, id: string): Promise<VehicleDto> {
    return this.db.transaction(async (manager) => {
      await this.lockOwner(manager, owner);
      await this.lockVehicle(manager, owner, id);
      await manager.query('UPDATE core.vehicles SET is_default = false WHERE owner_id = $1 AND is_default AND id <> $2', [owner, id]);
      await manager.query('UPDATE core.vehicles SET is_default = true WHERE owner_id = $1 AND id = $2 AND NOT is_default', [owner, id]);
      return this.get(owner, id, manager);
    });
  }

  async remove(owner: string, id: string): Promise<void> {
    try {
      await this.db.transaction(async (manager) => {
        await this.lockOwner(manager, owner);
        await this.lockVehicle(manager, owner, id);
        const { isDefault } = await this.get(owner, id, manager);
        await manager.query(
          'UPDATE core.vehicles SET deleted_at = now(), is_default = false WHERE owner_id = $1 AND id = $2', [owner, id],
        );
        await manager.query('DELETE FROM core.vehicle_photos WHERE vehicle_id = $1', [id]);
        if (isDefault) {
          await manager.query(
            `UPDATE core.vehicles SET is_default = true WHERE id = (
               SELECT id FROM core.vehicles WHERE owner_id = $1 AND deleted_at IS NULL ORDER BY created_at, id LIMIT 1
             )`, [owner],
          );
        }
      });
    } catch (error) {
      vehicleWriteError(error);
    }
  }

  async putPhoto(owner: string, id: string, file?: { buffer?: Buffer; mimetype: string }): Promise<void> {
    await this.get(owner, id);
    const jpeg = await validatedPhoto(file);
    await this.db.transaction(async (manager) => {
      await this.lockVehicle(manager, owner, id);
      await manager.query(
        `INSERT INTO core.vehicle_photos (vehicle_id, jpeg) VALUES ($1, $2)
         ON CONFLICT (vehicle_id) DO UPDATE SET jpeg = EXCLUDED.jpeg`, [id, jpeg],
      );
    });
  }

  async photo(owner: string, id: string): Promise<Buffer> {
    const [row]: { jpeg: Buffer | null }[] = await this.db.query(
      `SELECT p.jpeg ${ownVehicles} AND v.id = $2`, [owner, id],
    );
    if (!row?.jpeg) throw new NotFoundException();
    return row.jpeg;
  }

  async removePhoto(owner: string, id: string): Promise<void> {
    await this.db.transaction(async (manager) => {
      await this.lockVehicle(manager, owner, id);
      await manager.query('DELETE FROM core.vehicle_photos WHERE vehicle_id = $1', [id]);
    });
  }
}
