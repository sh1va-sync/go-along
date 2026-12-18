import { useRouter } from 'expo-router';
import { z } from 'zod';
import { AccountGate } from '@/src/features/auth/account-gate';
import { AuthForm } from '@/src/features/auth/auth-form';
import { AuthLayout, AuthLink } from '@/src/features/auth/auth-layout';
import { useSession } from '@/src/features/auth/session-provider';

export default function CompleteProfile() {
  const session = useSession();
  const router = useRouter();
  const owner = session.state.kind === 'signedIn' ? session.state.owner : undefined;
  return <AccountGate path="/profile">
    {owner && <AuthLayout title={owner.profileComplete ? 'Edit your profile' : 'Complete your profile'}
      description="Add your phone number with a country code, your home city, and your preferred language.">
      <AuthForm key={owner.id} fields={[
        { name: 'fullName', label: 'Full name', rule: z.string().min(2, 'Enter your full name').max(100), input: { autoComplete: 'name', maxLength: 100 } },
        { name: 'phone', label: 'Phone (e.g. +919876543210)', rule: z.string().regex(/^\+[1-9]\d{6,14}$/, 'Use international format starting with +'), input: { keyboardType: 'phone-pad', autoComplete: 'tel' } },
        { name: 'homeCity', label: 'Home city', rule: z.string().min(1, 'Enter your home city').max(100), input: { autoComplete: 'postal-address-locality', maxLength: 100 } },
        { name: 'preferredLanguage', label: 'Language code (e.g. en-IN)', rule: z.string().regex(/^[a-zA-Z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/, 'Enter a language code such as en-IN'), input: { autoCapitalize: 'none' } },
      ]} initial={{ fullName: owner.fullName, phone: owner.phone ?? '', homeCity: owner.homeCity ?? '', preferredLanguage: owner.preferredLanguage ?? '' }}
        submitLabel="Save profile" errorMessage={() => 'Could not save your profile. Check your details and try again.'}
        onSubmit={async ({ fullName = '', phone = '', homeCity = '', preferredLanguage = '' }) => {
          await session.complete({ fullName, phone, homeCity, preferredLanguage });
          router.replace('/profile');
        }} />
      <AuthLink href="/profile">Back to profile</AuthLink>
    </AuthLayout>}
  </AccountGate>;
}
