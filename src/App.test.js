import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import http from './store/services/http';

// answers come from here, so the test needs no server
jest.mock('./store/services/http', () => ({
  __esModule: true,
  default: { request: jest.fn() },
  setJwt: jest.fn(),
}));

test('home page shows the active products from the API', async () => {
  http.request.mockImplementation(({ url }) =>
    Promise.resolve({
      data: url === '/products'
        ? [
            { pid: 0, name: 'Custom', price: 0.39, active: 1 },
            { pid: 1, name: 'Lollipop', price: 1.25, active: 1 },
          ]
        : [],
    })
  );

  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>
  );

  expect(await screen.findByText('Lollipop')).toBeInTheDocument();
  expect(screen.getByText('Login')).toBeInTheDocument();
});
