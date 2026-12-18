import { useState } from 'react';
import { AuthForm, codeField, passwordField } from '@/src/features/auth/auth-form';
import { AuthLayout, AuthLink } from '@/src/features/auth/auth-layout';
import { useSession } from '@/src/features/auth/session-provider';

export default function ResetPassword() {
  const session = useSession();
  const [done, setDone] = useState(false);
  return <AuthLayout title={done ? 'Password updated' : 'Choose a new password'}
    description={done ? 'Sign in again using your new password.' : 'Enter your recovery code and a password with at least 12 characters.'}>
    {!done && <AuthForm fields={[codeField, passwordField()]} submitLabel="Update password"
      errorMessage={() => 'Could not reset your password. Check the code or request a new one.'}
      onSubmit={async ({ code = '', password = '' }) => {
        await session.reset(code, password);
        setDone(true);
      }} />}
    {!done && <AuthLink href="/forgot-password">Request a new code</AuthLink>}
    <AuthLink href="/login">Back to sign in</AuthLink>
  </AuthLayout>;
}
