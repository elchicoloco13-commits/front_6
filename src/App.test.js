import { render, screen } from '@testing-library/react';
import AstroDashboard from './pages/AstroDashboard';

jest.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }) => children,
  Routes: ({ children }) => children,
  Route: () => null,
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  NavLink: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => jest.fn(),
}));

test('shows the natal chart, saved charts, and compatibility tools', () => {
  render(<AstroDashboard />);

  expect(
    screen.getByRole('heading', { name: /natal chart calculator/i })
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /your saved charts/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /compatibility/i })).toBeInTheDocument();
  expect(
    screen.getByText(/sign in with your astropersonality account/i)
  ).toBeInTheDocument();
});
