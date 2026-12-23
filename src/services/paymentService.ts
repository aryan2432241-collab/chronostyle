import { localCreateOrder } from './localStore';

interface PaymentDetails {
  total: number;
  items: any[];
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip: string;
  };
  method: 'ONLINE' | 'COD';
}

/**
 * Pure frontend checkout/payment handler.
 * Saves the order straight to localStorage, reduces watch stock, and triggers an in-app notification.
 */
export const startPayment = async (
  details: PaymentDetails
): Promise<{ success: boolean; orderId?: string; error?: string }> => {
  try {
    // Brief simulated processing delay for realistic UX
    await new Promise(resolve => setTimeout(resolve, 600));

    const order = localCreateOrder({
      total: details.total,
      items: details.items,
      paymentMethod: details.method,
      user: {
        name: `${details.user.firstName} ${details.user.lastName}`.trim(),
        email: details.user.email,
        phone: details.user.phone,
        address: details.user.address,
        city: details.user.city,
        state: details.user.state,
        zip: details.user.zip,
      },
    });

    return { success: true, orderId: order.id };
  } catch (err: any) {
    console.error('Order placement error:', err);
    return { success: false, error: err?.message || 'Could not complete order.' };
  }
};
