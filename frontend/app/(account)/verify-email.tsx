import { useRouter } from 'expo-router';
import { AuthForm, codeField, emailField } from '@/src/features/auth/auth-form';
import { AuthLayout, AuthLink } from '@/src/features/auth/auth-layout';
import { useSession } from '@/src/features/auth/session-provider';
import { onboardingApi } from '@/src/services/api/onboarding';
import { accountDestination } from '@/src/features/auth/route-policy';

export default function VerifyEmail() {
  const router = useRouter();
  const session = useSession();
  const owner = session.state.kind === 'signedIn' ? session.state.owner : undefined;
  return <AuthLayout title="Verify your email" description="Enter the verification code from your inbox. If it hasn’t arrived, request another.">
    <AuthForm fields={[codeField]} submitLabel="Verify email"
      errorMessage={() => 'Could not verify this code. Check it or request a new one.'}
      onSubmit={async ({ code = '' }) => {
        const updated = await session.verify(code);
        router.replace(updated && updated.emailVerified ? accountDestination(updated) : updated ? '/profile' : '/login');
      }} />
    <AuthForm key={owner?.id ?? 'guest'} fields={owner ? [] : [emailField]} submitLabel="Request another code"
      errorMessage={() => 'Could not request a code. Try again.'}
      onSubmit={async ({ email = '' }) => {
        await onboardingApi.resend(owner?.email ?? email);
        return 'If the address can receive a new code, check its inbox and spam folder.';
      }} />
    <AuthLink href={owner ? '/profile' : '/login'}>{owner ? 'Back to profile' : 'Back to sign in'}</AuthLink>
  </AuthLayout>;
}
