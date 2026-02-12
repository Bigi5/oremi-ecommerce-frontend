import { PAYDUNYA_CONFIG, PAYDUNYA_API_URL } from '../config/paydunya';

interface CartItem {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
}

export const createPaydunyaInvoice = async (
  cartItems: CartItem[],
  orderId: string,
  totalAmount: number
) => {
  const payload = {
    invoice: {
      items: cartItems.map((item, index) => ({
        name: item.name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.quantity * item.unit_price,
      })),
      total_amount: totalAmount,
      description: `Commande #${orderId}`,
    },
    store: {
      name: PAYDUNYA_CONFIG.STORE_NAME,
    },
    actions: {
      cancel_url: PAYDUNYA_CONFIG.CANCEL_URL,
      return_url: `${PAYDUNYA_CONFIG.RETURN_URL}?order=${orderId}&total=${totalAmount}`,
    },
  };

  try {
    const response = await fetch(PAYDUNYA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'PAYDUNYA-MASTER-KEY': PAYDUNYA_CONFIG.MASTER_KEY,
        'PAYDUNYA-PRIVATE-KEY': PAYDUNYA_CONFIG.PRIVATE_KEY,
        'PAYDUNYA-PUBLIC-KEY': PAYDUNYA_CONFIG.PUBLIC_KEY,
        'PAYDUNYA-TOKEN': PAYDUNYA_CONFIG.TOKEN,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (result.response_code === '00') {
      window.location.href = result.response_text;
    } else {
      console.error('PayDunya error:', result);
      throw new Error('Payment initiation failed');
    }
  } catch (error) {
    console.error('Payment service error:', error);
    throw error;
  }
};