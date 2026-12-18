import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { DeletionSettings } from '../src/features/settings/deletion-settings';
import { PreferenceSettings } from '../src/features/settings/preference-settings';
import { SessionSettings } from '../src/features/settings/session-settings';
import { PublicProfileScreen } from '../src/features/settings/public-profile';
import { accountApi } from '../src/services/api/account';
import { ApiError } from '../src/services/api/auth-errors';
import { privateDestination } from '../src/features/auth/route-policy';

jest.mock('../src/features/auth/session-provider', () => ({
  useSession: () => ({ authenticated: (request: (token: string) => Promise<unknown>) => request('fixture'), logout: jest.fn() }),
}));
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: jest.fn() }) }));
jest.mock('../src/features/auth/auth-layout', () => ({ AuthLink: () => null }));
jest.mock('../src/services/api/account', () => ({
  accountApi: {
    deletion: jest.fn(), requestDeletion: jest.fn(), cancelDeletion: jest.fn(),
    preferences: jest.fn(), updatePreferences: jest.fn(), sessions: jest.fn(), revoke: jest.fn(),
    publicProfile: jest.fn(), publicPhoto: jest.fn(),
  },
}));

function Wrapper({ children }: { children: ReactNode }) {
  const [cache] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } }));
  return <QueryClientProvider client={cache}><PaperProvider><SafeAreaProvider initialMetrics={{
    frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 0, right: 0, bottom: 0, left: 0 },
  }}>{children}</SafeAreaProvider></PaperProvider></QueryClientProvider>;
}

test('settings require a session and are accessible before completing onboarding', () => {
  expect(privateDestination('/settings', undefined)).toBe('/login');
  expect(privateDestination('/settings', { emailVerified: false, profileComplete: false })).toBeNull();
});

test('deletion request asks for a password, displays persisted pending status and permits cancellation', async () => {
  jest.mocked(accountApi.deletion).mockResolvedValue({ status: 'none', requestedAt: null, cancelledAt: null });
  jest.mocked(accountApi.requestDeletion).mockRejectedValueOnce(new ApiError(403)).mockResolvedValueOnce({
    status: 'pending', requestedAt: '2026-12-18T12:00:00.000Z', cancelledAt: null,
  });
  jest.mocked(accountApi.cancelDeletion).mockResolvedValue({
    status: 'cancelled', requestedAt: '2026-12-18T12:00:00.000Z', cancelledAt: '2026-12-18T12:01:00.000Z',
  });
  await render(<Wrapper><DeletionSettings ownerId="fixture" /></Wrapper>);
  await screen.findByLabelText('Current password');
  await fireEvent.press(screen.getByRole('button', { name: 'Submit deletion request' }));
  await screen.findByText('Enter your current password');
  expect(accountApi.requestDeletion).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Current password'), 'fixture-password');
  await fireEvent.press(screen.getByRole('button', { name: 'Submit deletion request' }));
  await screen.findByText('The current password is incorrect.');
  await fireEvent.press(screen.getByRole('button', { name: 'Submit deletion request' }));
  await screen.findByText('Deletion requested');
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel deletion request' }));
  await screen.findByText(/Previous request cancelled/);
  expect(accountApi.cancelDeletion).toHaveBeenCalledWith('fixture');
}, 20_000);

test('preferences persist server-returned choices and send only the edited field', async () => {
  jest.mocked(accountApi.preferences).mockResolvedValue({ publicProfile: true, emailNotifications: false, pushNotifications: false });
  jest.mocked(accountApi.updatePreferences).mockResolvedValue({ publicProfile: false, emailNotifications: false, pushNotifications: false });
  await render(<Wrapper><PreferenceSettings ownerId="fixture" /></Wrapper>);
  const toggle = await screen.findByLabelText('Public profile');
  await fireEvent(toggle, 'valueChange', false);
  await waitFor(() => expect(accountApi.updatePreferences).toHaveBeenCalledWith('fixture', { publicProfile: false }));
  await screen.findByText('Preference saved.');
  expect(screen.getByLabelText('Public profile').props.value).toBe(false);
}, 20_000);

test('ending another session requires explicit confirmation', async () => {
  const date = '2026-12-18T12:00:00.000Z';
  const current = { id: 'current', clientType: 'web', current: true, createdAt: date, lastRefreshedAt: date, expiresAt: date } as const;
  const other = { ...current, id: 'other', clientType: 'native', current: false } as const;
  jest.mocked(accountApi.sessions).mockResolvedValueOnce({ items: [current, other] }).mockResolvedValue({ items: [current] });
  jest.mocked(accountApi.revoke).mockResolvedValue(undefined);
  await render(<Wrapper><SessionSettings ownerId="fixture" /></Wrapper>);
  await screen.findByText('Current session');
  await fireEvent.press(screen.getByText('End session'));
  expect(accountApi.revoke).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Confirm sign out' }));
  await waitFor(() => expect(accountApi.revoke).toHaveBeenCalledWith('fixture', 'other'));
  await screen.findByText('Session ended.');
}, 20_000);

test('guest profile shows public details and handles a hidden profile without fetching its photo', async () => {
  const id = '40468871-2b4c-4c0c-9956-3748288b49de';
  jest.mocked(accountApi.publicProfile).mockResolvedValueOnce({
    id, displayName: 'Asha', biography: 'Commutes daily', emailVerified: true,
    photoUrl: null, memberSince: '2026-12-18T12:00:00.000Z',
  }).mockRejectedValueOnce(new ApiError(404));
  const visible = await render(<Wrapper><PublicProfileScreen id={id} /></Wrapper>);
  await screen.findByText('Asha');
  expect(screen.getByText('Commutes daily')).toBeTruthy();
  expect(screen.getByText('Email verified')).toBeTruthy();
  await visible.unmount();
  await render(<Wrapper><PublicProfileScreen id={id} /></Wrapper>);
  await screen.findByText('Profile unavailable');
  expect(screen.queryByText('Asha')).toBeNull();
  expect(accountApi.publicPhoto).not.toHaveBeenCalled();
}, 20_000);
