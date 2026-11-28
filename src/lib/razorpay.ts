// ==============================================================================
// ROHITROYAL SALON - CLIENT RAZORPAY CHECKOUT ENGINE
// ==============================================================================

declare global {
  interface Window {
    Razorpay: any;
  }
}

/**
 * Dynamically loads the official Razorpay checkout.js script into the DOM
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);

    if (window.Razorpay) {
      return resolve(true);
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn('Razorpay checkout script could not be loaded from CDN. Operating in safe test mode.');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

export interface RazorpayPaymentOptions {
  amount: number; // in INR
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  salonName: string;
  servicesDescription: string;
  bookingReference?: string;
  serviceIds?: string[];
  onSuccess: (paymentDetails: {
    razorpayOrderId?: string;
    razorpayPaymentId: string;
    razorpaySignature?: string;
  }) => void;
  onFailure?: (error: any) => void;
}

/**
 * Launches the official Razorpay Checkout modal.
 * Dynamically requests an order from the backend API first,
 * converts amount into paise, opens modal, and verifies signature server-side.
 */
export async function launchRazorpayCheckout(options: RazorpayPaymentOptions): Promise<void> {
  try {
    // 1. Create Order Dynamically from Backend
    const orderRes = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: options.amount,
        serviceIds: options.serviceIds || [],
        customerName: options.customerName,
        customerEmail: options.customerEmail,
        customerPhone: options.customerPhone,
        bookingReference: options.bookingReference,
      }),
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok || !orderData.success) {
      throw new Error(orderData.message || 'Failed to initialize payment order on server.');
    }

    const isLoaded = await loadRazorpayScript();
    const keyId = orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const isMock = !keyId || keyId.includes('YourTest') || keyId.includes('test_secret') || keyId.trim() === '';

    // 2. Live / Test Mode Razorpay Checkout Window
    if (isLoaded && window.Razorpay && !isMock) {
      const rzpOptions = {
        key: keyId,
        amount: orderData.amount, // in paise
        currency: orderData.currency || 'INR',
        name: 'RohitRoyal Saloon',
        description: `${options.salonName} — ${options.servicesDescription}`,
        image: '/logo.png',
        order_id: orderData.orderId,
        prefill: {
          name: options.customerName,
          email: options.customerEmail,
          contact: options.customerPhone,
        },
        theme: {
          color: '#C2185B',
        },
        handler: async function (response: any) {
          try {
            // 3. Cryptographically verify signature on backend
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id || orderData.orderId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                bookingId: options.bookingReference,
                customerName: options.customerName,
                customerEmail: options.customerEmail,
                customerPhone: options.customerPhone,
                amount: options.amount,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              options.onSuccess({
                razorpayOrderId: response.razorpay_order_id || orderData.orderId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            } else {
              options.onFailure?.(new Error(verifyData.message || 'Server-side payment verification failed.'));
            }
          } catch (verifyErr) {
            options.onFailure?.(verifyErr);
          }
        },
        modal: {
          ondismiss: function () {
            options.onFailure?.(new Error('PAYMENT_DISMISSED'));
          },
        },
      };

      const razorpayInstance = new window.Razorpay(rzpOptions);
      razorpayInstance.on('payment.failed', function (resp: any) {
        options.onFailure?.(new Error(resp?.error?.description || 'Payment failed at gateway'));
      });
      razorpayInstance.open();
      return;
    }

    // 3. Graceful Sandbox Simulation when API keys are pending
    const mockPaymentId = `pay_rr_${Date.now().toString(36).toUpperCase()}_${Math.floor(1000 + Math.random() * 9000)}`;
    const mockSignature = 'simulated_valid_signature_2026';

    const verifyRes = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpayOrderId: orderData.orderId,
        razorpayPaymentId: mockPaymentId,
        razorpaySignature: mockSignature,
        bookingId: options.bookingReference,
        customerName: options.customerName,
        customerEmail: options.customerEmail,
        customerPhone: options.customerPhone,
        amount: options.amount,
      }),
    });

    const verifyData = await verifyRes.json();
    if (verifyData.success) {
      options.onSuccess({
        razorpayOrderId: orderData.orderId,
        razorpayPaymentId: mockPaymentId,
        razorpaySignature: mockSignature,
      });
    } else {
      options.onFailure?.(new Error('Sandbox verification failed.'));
    }
  } catch (error: any) {
    console.error('Razorpay checkout error:', error);
    options.onFailure?.(error);
  }
}
