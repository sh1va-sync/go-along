import { z } from 'zod';
import { apiRequest, jsonBody } from './request';

export const ownerSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  fullName: z.string(),
  phone: z.string().nullable(),
  homeCity: z.string().nullable(),
  preferredLanguage: z.string().nullable(),
  emailVerified: z.boolean(),
  profileComplete: z.boolean(),
});
export type Owner = z.infer<typeof ownerSchema>;
export type Completion = { fullName: string; phone: string; homeCity: string; preferredLanguage: string };
export type ProfileUpdate = {
  fullName?: string; phone?: string | null; homeCity?: string | null; preferredLanguage?: string | null;
  displayName?: string | null; biography?: string | null;
};

async function request(path: string, method: string, body?: object, token?: string) {
  return apiRequest(path, body ? jsonBody(method, body) : { method }, token);
}

export const onboardingApi = {
  async register(body: { fullName: string; email: string; password: string }) {
    await request('/auth/register', 'POST', body);
  },
  async verify(token: string) { await request('/auth/verify-email', 'POST', { token }); },
  async resend(email: string) { await request('/auth/resend-verification', 'POST', { email }); },
  async forgot(email: string) { await request('/auth/forgot-password', 'POST', { email }); },
  async reset(token: string, password: string) { await request('/auth/reset-password', 'POST', { token, password }); },
  async owner(token: string) {
    return ownerSchema.parse(await (await request('/users/me', 'GET', undefined, token)).json());
  },
  async complete(body: ProfileUpdate, token: string) {
    return ownerSchema.parse(await (await request('/users/me', 'PATCH', body, token)).json());
  },
};
