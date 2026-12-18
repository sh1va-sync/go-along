import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Button, Text } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { AuthForm, emailField, passwordField } from '../src/features/auth/auth-form';
import { accountDestination, privateDestination } from '../src/features/auth/route-policy';
import { SessionProvider, useSession } from '../src/features/auth/session-provider';
import { ApiError } from '../src/services/api/auth-errors';
import { sessionApi } from '../src/services/api/session';
import { onboardingApi } from '../src/services/api/onboarding';

jest.mock('../src/services/api/session', () => ({
  sessionApi: { refresh: jest.fn(), login: jest.fn(), logout: jest.fn() },
}));
jest.mock('../src/services/api/onboarding', () => ({
  onboardingApi: { owner: jest.fn() },
}));

test('guest and incomplete accounts cannot open private ride routes', () => {
  const unverified = { emailVerified: false, profileComplete: true };
  const incomplete = { emailVerified: true, profileComplete: false };
  const ready = { emailVerified: true, profileComplete: true };
  expect(privateDestination('/messages', undefined)).toBe('/login');
  expect(privateDestination('/publish', unverified)).toBe('/verify-email');
  expect(privateDestination('/my-rides', incomplete)).toBe('/complete-profile');
  expect(privateDestination('/profile', incomplete)).toBeNull();
  expect(privateDestination('/publish', ready)).toBeNull();
  expect(accountDestination(ready)).toBe('/explore');
});

test('sign-in validates fields before submitting and prevents repeated submissions', async () => {
  let finish = () => {};
  const submit = jest.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
  await render(<PaperProvider><AuthForm fields={[emailField, passwordField(true)]}
    submitLabel="Sign in" onSubmit={submit} errorMessage={() => 'Could not sign in'} /></PaperProvider>);
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(screen.getByText('Enter a valid email address')).toBeTruthy();
  expect(submit).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Email'), 'user@example.com');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'fixture password');
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(submit).toHaveBeenCalledTimes(1);
  await act(async () => { finish(); });
  await waitFor(() => expect(screen.getByLabelText('Password').props.value).toBe(''));
});

function SessionStatus() {
  const { state, restore, logout } = useSession();
  return <>
    <Text>{state.kind === 'signedIn' ? state.owner.fullName : state.kind}</Text>
    <Button title="Retry" onPress={() => void restore()} />
    <Button title="Sign out" onPress={() => void logout()} />
  </>;
}

test('restore distinguishes network errors from expiry and clears account cache on sign out', async () => {
  jest.mocked(sessionApi.refresh).mockRejectedValueOnce(new TypeError('offline'))
    .mockResolvedValueOnce({ accessToken: 'test-only-placeholder', expiresIn: 300 })
    .mockRejectedValueOnce(new ApiError(401));
  jest.mocked(sessionApi.logout).mockResolvedValueOnce(undefined);
  jest.mocked(onboardingApi.owner).mockResolvedValueOnce({
    id: 'user', email: 'user@example.com', fullName: 'Test Person',
    emailVerified: true, profileComplete: true, phone: null, homeCity: null, preferredLanguage: null,
  });
  const client = new QueryClient();
  await render(<QueryClientProvider client={client}><SessionProvider><SessionStatus /></SessionProvider></QueryClientProvider>);
  await screen.findByText('unavailable');
  await fireEvent.press(screen.getByText('Retry'));
  await screen.findByText('Test Person');
  client.setQueryData(['private'], 'fixture');
  await fireEvent.press(screen.getByText('Sign out'));
  await screen.findByText('guest');
  expect(client.getQueryData(['private'])).toBeUndefined();
  await fireEvent.press(screen.getByText('Retry'));
  await screen.findByText('guest');
  expect(sessionApi.refresh).toHaveBeenCalledTimes(3);
});
