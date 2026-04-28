/* eslint-disable */
import axios from 'axios';
import { showAlert } from './alerts';
const stripe = Stripe(
  'pk_test_51TOWjNF83JzaLGQdfzx2INJZEbN9XM66WgUIbdRklyMr8ukduWBWDlNA71xkmb7wMWtRvvoq5W4La66XsAdbiYDy001io4rehW',
);

export const bookTour = async (tourId) => {
  const btn = document.getElementById('book-tour');

  try {
    // 🔥 UI state (Processing...)
    btn.textContent = 'Processing...';
    btn.disabled = true;

    // 1) Get checkout session
    const session = await axios(`/api/v1/bookings/checkout-session/${tourId}`, {
      withCredentials: true,
    });

    // 2) Redirect to Stripe
    await stripe.redirectToCheckout({
      sessionId: session.data.session.id,
    });
  } catch (err) {
    console.log(err);

    // 🔥 restore UI
    btn.textContent = 'Book tour now!';
    btn.disabled = false;

    showAlert('error', err.response.data.message || 'Something went wrong');
  }
};
