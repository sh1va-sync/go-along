import { AccountGate } from '@/src/features/auth/account-gate';
import { useSession } from '@/src/features/auth/session-provider';
import { VehiclesScreen } from '@/src/features/vehicles/vehicles-screen';

export default function VehiclesRoute() {
  const { state } = useSession();
  return <AccountGate path="/vehicles">
    {state.kind === 'signedIn' && <VehiclesScreen key={state.owner.id} ownerId={state.owner.id} />}
  </AccountGate>;
}
