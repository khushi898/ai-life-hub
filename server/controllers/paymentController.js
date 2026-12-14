import Stripe from "stripe";
import User from "../models/User.js";

// 1. Create a Stripe Checkout page and send back its link
export const createCheckout = async (req, res) => {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const session = await stripe.checkout.sessions.create({
      mode: "payment", // one-time payment
      line_items: [
        {
          price_data: {
            currency: "gbp",
            product_data: { name: "AI Life Hub Pro" },
            unit_amount: 499, // in pence = £4.99
          },
          quantity: 1,
        },
      ],
      client_reference_id: req.user._id.toString(), // who is paying
      success_url: `${process.env.CLIENT_URL}/upgrade/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/upgrade`,
    });

    res.status(200).json({ status: true, url: session.url });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// 2. After paying, check with Stripe that it really was paid
export const verifyPayment = async (req, res) => {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);

    // Must be paid AND paid by this user
    if (
      session.payment_status !== "paid" ||
      session.client_reference_id !== req.user._id.toString()
    ) {
      return res.status(400).json({ status: false, message: "Payment not completed" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isPro: true },
      { new: true }
    ).select("-password");

    res.status(200).json({ status: true, isPro: true, user });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: false, message: error.message });
  }
};