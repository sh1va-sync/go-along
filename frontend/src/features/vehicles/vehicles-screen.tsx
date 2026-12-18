import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, LoadingSkeleton, StatePanel } from '@/src/components/ui';
import { AuthLink } from '@/src/features/auth/auth-layout';
import { useSession } from '@/src/features/auth/session-provider';
import { ApiError, authError } from '@/src/services/api/auth-errors';
import { vehiclesApi } from '@/src/services/api/vehicles';
import type { Vehicle, VehicleInput } from '@/src/services/api/vehicles';
import { colors, radius, spacing, typography } from '@/src/theme/tokens';
import { pickPhoto } from '@/src/services/storage/photo-picker';
import { typeLabels, VehicleForm } from './vehicle-form';

const statusLabels = { unverified: 'Unverified', pending: 'Verification pending', verified: 'Verified', rejected: 'Verification rejected' };
const panel = { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md,
  borderWidth: 1, borderColor: colors.border, gap: spacing.sm };

export function VehiclesScreen({ ownerId }: { ownerId: string }) {
  const [selection, setSelection] = useState<string | 'new'>();
  const editor = selection !== undefined;
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
        alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl,
      }}>
        <View style={{ width: '100%', maxWidth: 640, gap: spacing.lg }}>
          <View style={{ alignItems: 'flex-start' }}>
            {editor ? <AppButton mode="text" onPress={() => setSelection(undefined)}>Back to vehicles</AppButton>
              : <AuthLink href="/profile">Back to profile</AuthLink>}
            <Text accessibilityRole="header" style={typography.display}>
              {selection === 'new' ? 'Add vehicle' : editor ? 'Edit vehicle' : 'Your vehicles'}
            </Text>
          </View>
          {selection === 'new' ? <VehicleEditor ownerId={ownerId}
            onCreated={(id) => setSelection((current) => current === 'new' ? id : current)}
            onRemoved={() => setSelection(undefined)} />
            : selection ? <ExistingVehicle key={selection} ownerId={ownerId} id={selection}
              onRemoved={() => setSelection((current) => current === selection ? undefined : current)} />
            : <VehicleList ownerId={ownerId} onSelect={setSelection} />}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

function VehicleList({ ownerId, onSelect }: { ownerId: string; onSelect(id: string): void }) {
  const { authenticated } = useSession();
  const query = useInfiniteQuery({
    queryKey: ['vehicles', ownerId, 'list'],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => authenticated((token) => vehiclesApi.list(token, pageParam)),
    getNextPageParam: (page) => page.nextOffset,
  });
  const vehicles = query.data?.pages.flatMap((page) => page.items) ?? [];

  return <>
    <AppButton onPress={() => onSelect('new')}>Add vehicle</AppButton>
    {query.isPending && <LoadingSkeleton />}
    {query.isError && <StatePanel kind="error" title="Could not load vehicles"
      message={authError(query.error, 'Try again to get your vehicles.')}
      action={<AppButton mode="outlined" onPress={() => void query.refetch()}>Try again</AppButton>} />}
    {!query.isPending && !query.isError && vehicles.length === 0 &&
      <StatePanel title="No vehicles yet" message="Add a vehicle you plan to use for carpooling." />}
    {vehicles.map((vehicle) => <View key={vehicle.id} style={panel}>
      <Text accessibilityRole="header" variant="titleMedium">{vehicle.manufacturer} {vehicle.model}</Text>
      <Text>{vehicle.manufacturingYear} · {typeLabels[vehicle.vehicleType]} · {vehicle.passengerCapacity} passenger seats</Text>
      <Text>{vehicle.registrationNumber} · {statusLabels[vehicle.verificationStatus]}{vehicle.isDefault ? ' · Default vehicle' : ''}</Text>
      <AppButton mode="outlined" accessibilityLabel={`Edit ${vehicle.manufacturer} ${vehicle.model}, ${vehicle.registrationNumber}`}
        onPress={() => onSelect(vehicle.id)}>Edit vehicle</AppButton>
    </View>)}
    {query.hasNextPage && <AppButton mode="outlined" loading={query.isFetchingNextPage} disabled={query.isFetchingNextPage}
      onPress={() => void query.fetchNextPage()}>Load more vehicles</AppButton>}
  </>;
}

function ExistingVehicle({ ownerId, id, onRemoved }: { ownerId: string; id: string; onRemoved(): void }) {
  const { authenticated } = useSession();
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['vehicles', ownerId, id],
    queryFn: () => authenticated((token) => vehiclesApi.get(token, id)),
    retry: false,
  });
  if (data) return <VehicleEditor ownerId={ownerId} vehicle={data} onRemoved={onRemoved} />;
  if (isPending) return <LoadingSkeleton />;
  return <StatePanel kind="error" title="Could not load vehicle" message={authError(error, 'The vehicle may have been removed.')}
    action={<AppButton mode="outlined" onPress={() => void refetch()}>Try again</AppButton>} />;
}

function VehicleEditor({ ownerId, vehicle, onCreated, onRemoved }: {
  ownerId: string; vehicle?: Vehicle; onCreated?(id: string): void; onRemoved(): void;
}) {
  const { authenticated } = useSession();
  const cache = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string; error?: boolean }>();
  const lock = useRef(false);
  const id = vehicle?.id;

  async function perform<T>(work: () => Promise<T>, fallback: string): Promise<T | undefined> {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNotice(undefined);
    try {
      return await work();
    } catch (error) {
      setNotice({ title: 'Could not save change', error: true, message: authError(error, fallback) });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const invalidate = () => cache.invalidateQueries({ queryKey: ['vehicles', ownerId] });

  function save(input: VehicleInput) {
    return perform(async () => {
      let saved: Vehicle;
      try {
        saved = await authenticated((token) => vehiclesApi.save(token, input, id));
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          setNotice({ title: 'Vehicle details could not be saved', error: true,
            message: 'Check for a duplicate registration number. Passenger capacity must also cover seats offered on active or upcoming rides.' });
          return;
        }
        throw error;
      }
      cache.setQueryData(['vehicles', ownerId, saved.id], saved);
      await invalidate();
      setNotice({ title: 'Vehicle saved', message: 'Your vehicle details are up to date.' });
      if (!id) onCreated?.(saved.id);
      return saved;
    }, 'Check your vehicle details and try again.');
  }

  function changePhoto(vehicleId: string) {
    return perform(async () => {
      let form: FormData | undefined;
      try {
        form = await pickPhoto();
      } catch (error) {
        setNotice({ title: 'Could not choose photo', error: true,
          message: error instanceof Error && error.message.startsWith('Choose a')
            ? error.message : 'Check photo permissions or choose a JPEG, PNG, or WebP file.' });
        return;
      }
      if (!form) return;
      await authenticated((token) => vehiclesApi.putPhoto(token, vehicleId, form));
      await invalidate();
      setNotice({ title: 'Photo saved', message: 'Your new vehicle photo is ready.' });
    }, 'Choose a valid JPEG, PNG, or WebP photo up to 5 MiB and try again.');
  }

  return <>
    {vehicle && <View style={panel}>
      <Text variant="titleMedium">{statusLabels[vehicle.verificationStatus]}</Text>
      {vehicle.isDefault ? <Text>Default vehicle</Text>
        : <AppButton mode="outlined" disabled={busy} onPress={() => void perform(async () => {
          await authenticated((token) => vehiclesApi.setDefault(token, vehicle.id));
          await invalidate();
        }, 'Could not change your default vehicle. Try again.')}>Make default</AppButton>}
    </View>}
    <View style={panel}><VehicleForm initial={vehicle} busy={busy} onSave={save} /></View>
    {vehicle && <View style={panel}>
      <Text accessibilityRole="header" variant="titleMedium">Vehicle photo</Text>
      {vehicle.photoUpdatedAt && <VehiclePhoto ownerId={ownerId} vehicle={vehicle} />}
      <AppButton mode="outlined" disabled={busy} onPress={() => void changePhoto(vehicle.id)}>
        {vehicle.photoUpdatedAt ? 'Replace photo' : 'Choose photo'}
      </AppButton>
      {vehicle.photoUpdatedAt && <AppButton mode="text" disabled={busy} onPress={() => void perform(async () => {
        await authenticated((token) => vehiclesApi.removePhoto(token, vehicle.id));
        cache.removeQueries({ queryKey: ['vehicles', ownerId, vehicle.id, 'photo'] });
        await invalidate();
      }, 'Could not remove the photo. Try again.')}>Remove photo</AppButton>}
    </View>}
    {notice && <StatePanel kind={notice.error ? 'error' : 'success'} title={notice.title} message={notice.message} />}
    {vehicle && (confirm ? <StatePanel title="Remove this vehicle?"
      message="The vehicle will be removed from your list. A vehicle needed for an upcoming or active ride must stay in your account."
      action={<View style={{ gap: spacing.sm }}>
        <AppButton mode="outlined" disabled={busy} onPress={() => setConfirm(false)}>Keep vehicle</AppButton>
        <AppButton buttonColor={colors.error} disabled={busy} onPress={() => void perform(async () => {
          await authenticated((token) => vehiclesApi.remove(token, vehicle.id));
          onRemoved();
          cache.removeQueries({ queryKey: ['vehicles', ownerId, vehicle.id] });
          await cache.invalidateQueries({ queryKey: ['vehicles', ownerId, 'list'] });
        }, 'Could not remove this vehicle. Check whether it is needed for an active or upcoming ride.')}>Confirm removal</AppButton>
      </View>} />
      : <AppButton mode="text" textColor={colors.error} disabled={busy} onPress={() => setConfirm(true)}>Remove vehicle</AppButton>)}
  </>;
}

function VehiclePhoto({ ownerId, vehicle }: { ownerId: string; vehicle: Vehicle }) {
  const { authenticated } = useSession();
  const { data, isPending, refetch } = useQuery({
    queryKey: ['vehicles', ownerId, vehicle.id, 'photo', vehicle.photoUpdatedAt],
    queryFn: () => authenticated((token) => vehiclesApi.photo(token, vehicle.id)),
    gcTime: 0,
  });
  if (data) return <Image accessibilityLabel="Vehicle photo" accessibilityRole="image"
    source={{ uri: data }} style={{ width: '100%', height: 180, borderRadius: radius.lg }} resizeMode="contain" />;
  if (isPending) return <LoadingSkeleton />;
  return <StatePanel kind="error" title="Photo unavailable" message="Try loading your photo again."
    action={<AppButton mode="outlined" onPress={() => void refetch()}>Retry photo</AppButton>} />;
}
