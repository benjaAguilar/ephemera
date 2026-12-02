import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './LoginForm';
import { TTL_OPTIONS } from '@ephemera/schemas';
import type { AuthApi } from '../../api/auth.api';
import { MemoryRouter } from 'react-router';
import { ApiError } from '../../utils/customError';

const authApi: AuthApi = {
  getCurrentUser: vi.fn(),
  createUser: vi.fn(),
};

describe('LoginForm', () => {
  it('renders the form', () => {
    render(<LoginForm authApi={authApi} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByText('Select your expiration date')).toBeInTheDocument();

    expect(screen.getByText('Username')).toBeInTheDocument();
    expect(screen.getByText('Expiration')).toBeInTheDocument();

    expect(screen.getByText('Create')).toBeInTheDocument();
  });

  it('Renders the correct TTL values', () => {
    render(<LoginForm authApi={authApi} />, {
      wrapper: MemoryRouter,
    });

    TTL_OPTIONS.map((opt) => {
      expect(screen.getByText(opt)).toBeInTheDocument();
    });
  });

  it('Shows instant error messages', async () => {
    const user = userEvent.setup();
    render(<LoginForm authApi={authApi} />, {
      wrapper: MemoryRouter,
    });

    const input = screen.getByRole('textbox');
    await user.type(input, 'sun');

    expect(input).toHaveValue('sun');
    expect(screen.getByText('Username must be at least 4 characters')).toBeInTheDocument();
  });

  it('its possible to select a ttl', async () => {
    const user = userEvent.setup();
    render(<LoginForm authApi={authApi} />, {
      wrapper: MemoryRouter,
    });

    const select = document.getElementById('ttl') as HTMLSelectElement;
    await user.selectOptions(select, '30m');

    expect(select.value).toBe('30m');
  });

  describe('sendForm()', () => {
    it('should show validation errors if input is incorrect', async () => {
      const user = userEvent.setup();
      render(<LoginForm authApi={authApi} />, {
        wrapper: MemoryRouter,
      });

      // write name
      const input = screen.getByRole('textbox');
      await user.type(input, 'no spaces');

      const send = screen.getByRole('button');
      await user.click(send);

      expect(authApi.createUser).not.toHaveBeenCalled();
      expect(screen.getByText('No spaces are allowed between the name')).toBeInTheDocument();
      expect(screen.getByText('Please select a valid time to live duration')).toBeInTheDocument();
    });

    it('should call createUser if filled input is correct', async () => {
      const user = userEvent.setup();
      render(<LoginForm authApi={authApi} />, {
        wrapper: MemoryRouter,
      });

      // write name
      const input = screen.getByRole('textbox');
      await user.type(input, 'sunny');

      // select ttl
      const select = document.getElementById('ttl') as HTMLSelectElement;
      await user.selectOptions(select, '30m');

      // click send btn
      const send = screen.getByRole('button');
      await user.click(send);

      expect(authApi.createUser).toHaveBeenCalledWith('sunny', '30m');
    });

    it('should show an alert message if api call fails', async () => {
      vi.mocked(authApi.createUser).mockRejectedValueOnce(
        new ApiError(409, 'Username already exists'),
      );
      const user = userEvent.setup();
      render(<LoginForm authApi={authApi} />, {
        wrapper: MemoryRouter,
      });
      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      // write name
      const input = screen.getByRole('textbox');
      await user.type(input, 'sunny');

      // select ttl
      const select = document.getElementById('ttl') as HTMLSelectElement;
      await user.selectOptions(select, '30m');

      // click send btn
      const send = screen.getByRole('button');
      await user.click(send);

      expect(alertSpy).toHaveBeenCalledWith('Username already exists');
    });
  });
});
