import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import type { AuthApi } from '../../api/auth.api';
import { MemoryRouter } from 'react-router';
import { ApiError } from '../../utils/customError';
import { KillSessionBtn } from './KillSessionBtn';

const authApi: AuthApi = {
  getCurrentUser: vi.fn(),
  createUser: vi.fn(),
  killSession: vi.fn(),
};

describe('KillSessionBtn', () => {
  it('Should render the Btn', () => {
    render(<KillSessionBtn authApi={authApi} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('Kill Session')).toBeInTheDocument();
  });

  it('Should call killSession api on btn click', async () => {
    const user = userEvent.setup();
    render(<KillSessionBtn authApi={authApi} />, {
      wrapper: MemoryRouter,
    });

    const btn = screen.getByText('Kill Session');
    await user.click(btn);

    expect(authApi.killSession).toHaveBeenCalledOnce();
  });

  it('Should show an error if api call fails', async () => {
    vi.mocked(authApi.killSession).mockRejectedValueOnce(
      new ApiError(500, 'Internal Server Error'),
    );
    const user = userEvent.setup();
    render(<KillSessionBtn authApi={authApi} />, {
      wrapper: MemoryRouter,
    });
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    const btn = screen.getByText('Kill Session');
    await user.click(btn);

    expect(alertSpy).toHaveBeenCalledWith('Internal Server Error');
  });
});
