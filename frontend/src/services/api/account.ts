import { z } from 'zod';
import { ownerSchema } from './onboarding';
import { apiRequest, jsonBody, readPhoto } from './request';

const publicProfile = z.object({
  id: z.uuid(), displayName: z.string(), biography: z.string().nullable(),
  photoUrl: z.string().nullable(), memberSince: z.iso.datetime(), emailVerified: z.boolean(),
});
const preferences = z.object({
  publicProfile: z.boolean(), emailNotifications: z.boolean(), pushNotifications: z.boolean(),
});
const privateProfile = ownerSchema.extend(publicProfile.shape).extend({ preferences, customDisplayName: z.string().nullable() });
const contactInput = z.object({ name: z.string(), phone: z.string(), relationship: z.string() });
const contact = contactInput.extend({ id: z.uuid() });
const activeSession = z.object({
  id: z.uuid(), clientType: z.enum(['web', 'native', 'unknown']), current: z.boolean(),
  createdAt: z.iso.datetime(), lastRefreshedAt: z.iso.datetime(), expiresAt: z.iso.datetime(),
});
const sessionPage = z.object({ items: z.array(activeSession), nextOffset: z.number().int().optional() });
const deletion = z.object({
  status: z.enum(['none', 'pending', 'cancelled']),
  requestedAt: z.iso.datetime().nullable(), cancelledAt: z.iso.datetime().nullable(),
});
export type PrivateProfile = z.infer<typeof privateProfile>;
export type Preferences = z.infer<typeof preferences>;
export type Contact = z.infer<typeof contact>;
export type ContactInput = z.infer<typeof contactInput>;
export type ActiveSession = z.infer<typeof activeSession>;
export type DeletionStatus = z.infer<typeof deletion>;

const me = '/users/me';
export const accountApi = {
  async publicProfile(id: string) {
    return publicProfile.parse(await (await apiRequest('/users/' + z.uuid().parse(id) + '/profile')).json());
  },
  async publicPhoto(id: string) {
    return readPhoto(await apiRequest('/users/' + z.uuid().parse(id) + '/photo'));
  },
  async profile(token: string) {
    return privateProfile.parse(await (await apiRequest(me, {}, token)).json());
  },
  async photo(token: string) {
    return readPhoto(await apiRequest(me + '/photo', {}, token));
  },
  async uploadPhoto(token: string, form: FormData) {
    await apiRequest(me + '/photo', { method: 'PUT', body: form }, token);
  },
  async removePhoto(token: string) {
    await apiRequest(me + '/photo', { method: 'DELETE' }, token);
  },
  async preferences(token: string) {
    return preferences.parse(await (await apiRequest(me + '/preferences', {}, token)).json());
  },
  async updatePreferences(token: string, body: Partial<Preferences>) {
    return preferences.parse(await (await apiRequest(me + '/preferences', jsonBody('PATCH', body), token)).json());
  },
  async contacts(token: string) {
    return z.array(contact).parse(await (await apiRequest(me + '/emergency-contacts', {}, token)).json());
  },
  async saveContact(token: string, body: ContactInput, id?: string) {
    return contact.parse(await (await apiRequest(me + '/emergency-contacts' + (id ? '/' + id : ''),
      jsonBody(id ? 'PUT' : 'POST', body), token)).json());
  },
  async removeContact(token: string, id: string) {
    await apiRequest(me + '/emergency-contacts/' + id, { method: 'DELETE' }, token);
  },
  async sessions(token: string, offset: number) {
    return sessionPage.parse(await (await apiRequest('/auth/sessions?offset=' + offset, {}, token)).json());
  },
  async revoke(token: string, id: string) {
    await apiRequest('/auth/sessions/' + id, { method: 'DELETE' }, token);
  },
  async deletion(token: string) {
    return deletion.parse(await (await apiRequest(me + '/deletion-request', {}, token)).json());
  },
  async requestDeletion(token: string, password: string) {
    return deletion.parse(await (await apiRequest(me + '/deletion-request', jsonBody('POST', { password }), token)).json());
  },
  async cancelDeletion(token: string) {
    return deletion.parse(await (await apiRequest(me + '/deletion-request', { method: 'DELETE' }, token)).json());
  },
};
