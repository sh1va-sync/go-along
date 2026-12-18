import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { HelperText, Switch, Text } from 'react-native-paper';
import { z } from 'zod';
import { AppButton, AppTextField } from '@/src/components/ui';
import { vehicleTypes } from '@/src/services/api/vehicles';
import type { Vehicle, VehicleInput } from '@/src/services/api/vehicles';
import { spacing } from '@/src/theme/tokens';

export const typeLabels = {
  hatchback: 'Hatchback', sedan: 'Sedan', suv: 'SUV', mpv: 'MPV', van: 'Van', other: 'Other',
};
const singleLine = (max: number) => z.string().trim().min(1, 'Enter a value').max(max)
  .regex(/^[^\p{Cc}\p{Cf}]+$/u, 'Use a single line of text');
const formSchema = z.object({
  manufacturer: singleLine(60),
  model: singleLine(60),
  manufacturingYear: z.string().trim().refine((year) =>
    /^\d{4}$/.test(year) && Number(year) >= 1886 && Number(year) <= new Date().getUTCFullYear() + 1,
  'Enter a valid manufacturing year'),
  colour: singleLine(40),
  registrationNumber: z.string().trim().refine((value) =>
    /^[A-Z0-9]{2,20}$/i.test(value.replace(/[ -]/g, '')), 'Enter 2 to 20 letters or digits'),
  passengerCapacity: z.string().trim().regex(/^[1-8]$/, 'Enter 1 to 8 passenger seats'),
  vehicleType: z.enum(vehicleTypes),
  airConditioning: z.boolean(),
});
const fields = [
  { name: 'manufacturer', label: 'Manufacturer', max: 60 },
  { name: 'model', label: 'Model', max: 60 },
  { name: 'manufacturingYear', label: 'Manufacturing year', max: 4, numeric: true },
  { name: 'colour', label: 'Colour', max: 40 },
  { name: 'registrationNumber', label: 'Registration number', max: 32 },
  { name: 'passengerCapacity', label: 'Passenger seats (excluding driver)', max: 1, numeric: true },
] as const;

export function VehicleForm({ initial, busy, onSave }: {
  initial?: Vehicle; busy: boolean; onSave(input: VehicleInput): Promise<Vehicle | undefined>;
}) {
  const { control, handleSubmit, reset } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initial ? toForm(initial) : {
      manufacturer: '', model: '', manufacturingYear: '', colour: '',
      registrationNumber: '', passengerCapacity: '', vehicleType: 'hatchback', airConditioning: false,
    },
  });
  const submit = handleSubmit(async (values) => {
    const saved = await onSave({
      ...values, manufacturingYear: Number(values.manufacturingYear),
      passengerCapacity: Number(values.passengerCapacity),
    });
    if (saved) reset(toForm(saved));
  });

  return <View style={{ gap: spacing.sm }}>
    {fields.map((field) => <Controller key={field.name} control={control} name={field.name}
      render={({ field: input, fieldState }) => <View>
        <AppTextField ref={input.ref} label={field.label} accessibilityLabel={field.label} value={input.value}
          onChangeText={input.onChange} onBlur={input.onBlur} maxLength={field.max} disabled={busy}
          autoCapitalize={field.name === 'registrationNumber' ? 'characters' : 'sentences'}
          keyboardType={'numeric' in field ? 'number-pad' : 'default'} error={Boolean(fieldState.error)} />
        {fieldState.error?.message && <HelperText type="error" accessibilityRole="alert">{fieldState.error.message}</HelperText>}
      </View>} />)}
    <Text accessibilityRole="header" variant="titleSmall">Vehicle type</Text>
    <Controller control={control} name="vehicleType" render={({ field }) =>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {vehicleTypes.map((type) => <AppButton key={type} disabled={busy}
          accessibilityState={{ selected: field.value === type }}
          mode={field.value === type ? 'contained' : 'outlined'}
          onPress={() => field.onChange(type)}>{typeLabels[type]}</AppButton>)}
      </View>} />
    <Controller control={control} name="airConditioning" render={({ field }) =>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
        <Text>Air conditioning</Text>
        <Switch accessibilityLabel="Air conditioning" disabled={busy} value={field.value} onValueChange={field.onChange} />
      </View>} />
    <AppButton disabled={busy} onPress={() => void submit()}>Save vehicle</AppButton>
  </View>;
}

function toForm(vehicle: Vehicle): z.infer<typeof formSchema> {
  return {
    ...vehicle, manufacturingYear: String(vehicle.manufacturingYear), passengerCapacity: String(vehicle.passengerCapacity),
  };
}
