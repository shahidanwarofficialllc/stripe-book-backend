import express from "express";
import cors from "cors";
import Stripe from "stripe";
import path from "path";
import { fileURLToPath } from "url";

// ✅ Stripe Secret Test Key (Stripe Dashboard → Developers → API Keys)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(express.json());
app.use(cors());

// ✅ File path setup (backend ko current folder ka path dena zaroori hota hai)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Book file location
const BOOK_PATH = path.join(__dirname, "book", "candlesticktechnicalanalysis.pdf");

// ✅ Payment API (Create Stripe Checkout Session)
app.post("/create-checkout-session", async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: "Candlestick Technical Analysis (PDF Book)" },
            unit_amount: 1000 // price in cents → $10 (change if needed)
          },
          quantity: 1
        }
      ],
      mode: "payment",
      success_url: "https://shahidanwarllcuniversity.com/html-files/shop/success.html?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: "https://shahidanwarllcuniversity.com/html-files/shop/cancel.html"
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Payment session failed" });
  }
});

// ✅ Secure Download Route
app.get("/download", async (req, res) => {
  const sessionId = req.query.session_id;

  if (!sessionId) {
    return res.status(400).send("Session ID is missing!");
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return res.status(403).send("Payment not completed!");
    }

    // ✅ Send book to paid user
    res.download(BOOK_PATH, "CandlestickTechnicalAnalysis.pdf");
  } catch (error) {
    return res.status(500).send("Download error");
  }
});

// ✅ Start Backend Server
app.listen(5000, () => console.log("✅ Server running on http://localhost:5000"));
