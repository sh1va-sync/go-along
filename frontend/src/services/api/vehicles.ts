import { z } from 'zod';
import { apiRequest, readPhoto } from './request';

export const vehicleTypes = ['hatchback', 'sedan', 'suv', 'mpv', 'van', 'other'] as const;
const vehicleType = z.enum(vehicleTypes);
const vehicle = z.object({
  id: z.uuid(),
  manufacturer: z.string(),
  model: z.string(),
  manufacturingYear: z.number().int(),
  colour: z.string(),
  registrationNumber: z.string(),
  vehicleType,
  passengerCapacity: z.number().int(),
  airConditioning: z.boolean(),
  isDefault: z.boolean(),
  verificationStatus: z.enum(['unverified', 'pending', 'verified', 'rejected']),
  photoUpdatedAt: z.iso.datetime().nullable(),
});
const page = z.object({ items: z.array(vehicle), nextOffset: z.number().int().optional() });
export type Vehicle = z.infer<typeof vehicle>;
export type VehicleInput = Omit<Vehicle, 'id' | 'isDefault' | 'verificationStatus' | 'photoUpdatedAt'>;

async function request(token: string, path = '', init: RequestInit = {}) {
  return apiRequest('/vehicles' + path, init, token);
}

export const vehiclesApi = {
  async list(token: string, offset: number) {
    return page.parse(await (await request(token, '?offset=' + offset)).json());
  },
  async get(token: string, id: string) {
    return vehicle.parse(await (await request(token, '/' + id)).json());
  },
  async save(token: string, values: VehicleInput, id?: string) {
    const response = await request(token, id ? '/' + id : '', {
      method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values),
    });
    return vehicle.parse(await response.json());
  },
  async setDefault(token: string, id: string) {
    await request(token, '/' + id + '/default', { method: 'PUT' });
  },
  async remove(token: string, id: string) {
    await request(token, '/' + id, { method: 'DELETE' });
  },
  async putPhoto(token: string, id: string, form: FormData) {
    await request(token, '/' + id + '/photo', { method: 'PUT', body: form });
  },
  async removePhoto(token: string, id: string) {
    await request(token, '/' + id + '/photo', { method: 'DELETE' });
  },
  async photo(token: string, id: string): Promise<string> {
    return readPhoto(await request(token, '/' + id + '/photo'));
  },
};
