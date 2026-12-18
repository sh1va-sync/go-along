import { AuthForm, emailField } from '@/src/features/auth/auth-form';
import { AuthLayout, AuthLink } from '@/src/features/auth/auth-layout';
import { onboardingApi } from '@/src/services/api/onboarding';

export default function ForgotPassword() {
  return <AuthLayout title="Reset your password" description="Enter your email address to request a recovery code.">
    <AuthForm fields={[emailField]} submitLabel="Request recovery code" errorMessage={() => 'Could not request a code. Try again.'}
      onSubmit={async ({ email = '' }) => {
        await onboardingApi.forgot(email);
        return 'If the address is eligible, check its inbox and spam folder for a recovery code.';
      }} />
    <AuthLink href="/reset-password">I have a recovery code</AuthLink>
    <AuthLink href="/login">Back to sign in</AuthLink>
  </AuthLayout>;
}
