import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { PricingPage } from './PricingPage.jsx';

const mockGetHistory = vi.fn();

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: { email: 'candidate@example.com', displayName: 'Test Candidate' },
    candidate: { email: 'candidate@example.com', fullName: 'Test Candidate' },
  }),
}));

vi.mock('../api/client.js', () => ({
  paymentApi: {
    getHistory: (...args) => mockGetHistory(...args),
    createOrder: vi.fn(),
    verifyPayment: vi.fn(),
    markFailed: vi.fn(),
  },
}));

describe('PricingPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders plans, Pro Active badge, and shows Slip button only for paid and failed orders', async () => {
    mockGetHistory.mockResolvedValue({
      data: {
        isPro: true,
        orders: [
          {
            _id: 'o1',
            planId: 'pro_monthly',
            razorpayOrderId: 'order_paid_1',
            razorpayPaymentId: 'pay_123',
            amountInPaise: 19900,
            status: 'paid',
            paidAt: '2026-12-26T10:00:00.000Z',
          },
          {
            _id: 'o2',
            planId: 'pro_lifetime',
            razorpayOrderId: 'order_failed_2',
            amountInPaise: 49900,
            status: 'failed',
            updatedAt: '2026-12-26T10:05:00.000Z',
          },
          {
            _id: 'o3',
            planId: 'pro_monthly',
            razorpayOrderId: 'order_created_3',
            amountInPaise: 19900,
            status: 'created',
            createdAt: '2026-12-26T10:10:00.000Z',
          },
        ],
      },
    });

    render(<PricingPage />);

    expect(screen.getByText('Pro Monthly')).toBeInTheDocument();
    expect(screen.getByText('Pro Lifetime')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Pro Active')).toBeInTheDocument();
    });

    // Only paid and failed orders should show a Slip button (2 buttons, not 3)
    const slipButtons = screen.getAllByRole('button', { name: /Slip/i });
    expect(slipButtons).toHaveLength(2);
  });
});
