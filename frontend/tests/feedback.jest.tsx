import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { AppButton, StatePanel } from '../src/components/ui';

test('error feedback explains failure and offers a working retry action', async () => {
  const retry = jest.fn();
  await render(
    <PaperProvider>
      <StatePanel
        kind="error"
        title="Backend unavailable"
        message="Connection failed."
        action={<AppButton onPress={retry} accessibilityLabel="Retry backend readiness check">Retry check</AppButton>}
      />
    </PaperProvider>,
  );
  expect(screen.getByText('Connection failed.')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Retry backend readiness check'));
  expect(retry).toHaveBeenCalledTimes(1);
});

test('empty feedback does not imply that ride data exists', async () => {
  await render(<PaperProvider><StatePanel title="No rides to show yet" message="Ride search is coming later." /></PaperProvider>);
  expect(screen.getByText('Ride search is coming later.')).toBeTruthy();
  expect(screen.queryByText('Backend unavailable')).toBeNull();
});
