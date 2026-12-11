import React from 'react';
import { act, render } from '@testing-library/react-native';
import App from '../src/App';

jest.useFakeTimers();

test('opens on the welcome screen', async () => {
  const screen = await render(<App />);
  await act(async () => {
    jest.advanceTimersByTime(3000);
  });
  expect(screen.getByText('Skittle!')).toBeTruthy();
  expect(screen.getByText('Getting Started')).toBeTruthy();
});
