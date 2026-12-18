import { useRouter } from 'expo-router';
import { ApiError } from '@/src/services/api/auth-errors';
import { AuthForm, emailField, passwordField } from '@/src/features/auth/auth-form';
import { AuthLayout, AuthLink } from '@/src/features/auth/auth-layout';
import { accountDestination } from '@/src/features/auth/route-policy';
import { useSession } from '@/src/features/auth/session-provider';

export default function Login() {
  const router = useRouter();
  const session = useSession();
  return <AuthLayout title="Sign in">
    <AuthForm fields={[emailField, passwordField(true)]} submitLabel="Sign in"
      errorMessage={(error) => error instanceof ApiError && error.status === 401
        ? 'Check your email and password and try again.' : 'Could not sign in. Try again.'}
      onSubmit={async ({ email = '', password = '' }) => {
        router.replace(accountDestination(await session.login(email, password)));
      }} />
    <AuthLink href="/forgot-password">Forgot your password?</AuthLink>
    <AuthLink href="/signup">Create an account</AuthLink>
    <AuthLink href="/explore">Back to Explore</AuthLink>
  </AuthLayout>;
}
