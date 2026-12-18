import type { Owner } from '@/src/services/api/onboarding';

export function accountDestination(owner: Pick<Owner, 'emailVerified' | 'profileComplete'>) {
  if (!owner.emailVerified) return '/verify-email';
  if (!owner.profileComplete) return '/complete-profile';
  return '/explore';
}

export function privateDestination(path: string, owner: Pick<Owner, 'emailVerified' | 'profileComplete'> | undefined) {
  if (!owner) return '/login';
  if (path === '/profile' || path === '/vehicles' || path === '/settings') return null;
  const step = accountDestination(owner);
  return step === '/explore' ? null : step;
}
