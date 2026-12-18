import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { privateDestination } from '../src/features/auth/route-policy';
import { VehicleForm } from '../src/features/vehicles/vehicle-form';

test('vehicle settings require a session and are available during onboarding', () => {
  expect(privateDestination('/vehicles', undefined)).toBe('/login');
  expect(privateDestination('/vehicles', { emailVerified: false, profileComplete: false })).toBeNull();
});

test('vehicle form rejects invalid passenger capacity and sends typed values', async () => {
  const save = jest.fn(async () => undefined);
  const initial = {
    id: '40468871-2b4c-4c0c-9956-3748288b49de', manufacturer: 'Tata', model: 'Nexon',
    manufacturingYear: 2022, colour: 'Blue', registrationNumber: 'TS09AB1234',
    passengerCapacity: 3, vehicleType: 'hatchback', airConditioning: false,
    verificationStatus: 'unverified', isDefault: true, photoUpdatedAt: null,
  } as const;
  await render(<PaperProvider><VehicleForm busy={false} onSave={save} initial={initial} /></PaperProvider>);
  await fireEvent.changeText(screen.getByLabelText('Passenger seats (excluding driver)'), '9');
  await fireEvent.press(screen.getByRole('button', { name: 'Save vehicle' }));
  await screen.findByText('Enter 1 to 8 passenger seats');
  expect(save).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Passenger seats (excluding driver)'), '4');
  await fireEvent.press(screen.getByRole('button', { name: 'SUV' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Save vehicle' }));
  await waitFor(() => expect(save).toHaveBeenCalledWith({
    manufacturer: 'Tata', model: 'Nexon', manufacturingYear: 2022, colour: 'Blue',
    registrationNumber: 'TS09AB1234', passengerCapacity: 4, vehicleType: 'suv', airConditioning: false,
  }));
});
