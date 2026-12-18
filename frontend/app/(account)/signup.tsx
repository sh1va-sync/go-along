import { useRouter } from 'expo-router';
import { z } from 'zod';
import { AuthForm, emailField, passwordField } from '@/src/features/auth/auth-form';
import { AuthLayout, AuthLink } from '@/src/features/auth/auth-layout';
import { onboardingApi } from '@/src/services/api/onboarding';

export default function Signup() {
  const router = useRouter();
  return <AuthLayout title="Create your account" description="Use an email address you can access. Your password must have at least 12 characters.">
    <AuthForm fields={[
      { name: 'fullName', label: 'Full name', rule: z.string().min(2, 'Enter your full name').max(100), input: { autoComplete: 'name', maxLength: 100 } },
      emailField, passwordField(),
    ]} submitLabel="Create account" errorMessage={() => 'Could not create an account. If you already have one, sign in or reset your password.'}
      onSubmit={async ({ fullName = '', email = '', password = '' }) => {
        await onboardingApi.register({ fullName, email, password });
        router.replace('/verify-email');
      }} />
    <AuthLink href="/login">Already have an account? Sign in</AuthLink>
  </AuthLayout>;
}
