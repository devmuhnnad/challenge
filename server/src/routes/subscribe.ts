import { Router, Request, Response } from 'express';

const router = Router();

// In-memory storage for subscriptions
const subscriptions = new Map<string, { email: string; product: any; timestamp: number }>();

// Simulate realistic behavior
function randomDelay(): Promise<void> {
  const delay = Math.random() * 2000 + 800; // 800-2800ms
  return new Promise((resolve) => setTimeout(resolve, delay));
}

function shouldSimulateError(): { error: boolean; code?: number; message?: string } {
  const rand = Math.random();
  
  if (rand < 0.05) {
    // 5% chance of server error
    return { error: true, code: 500, message: 'server_error' };
  }
  
  return { error: false };
}

router.post('/subscribe-price-drop', async (req: Request, res: Response) => {
  // Simulate realistic delay
  await randomDelay();

  const { email, product } = req.body;

  // Validate email
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ ok: false, error: 'invalid_email' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ ok: false, error: 'invalid_email' });
  }

  // Validate product data
  if (!product || !product.name || !product.price || !product.url) {
    return res.status(400).json({ ok: false, error: 'invalid_product' });
  }

  // Simulate random errors
  const errorSim = shouldSimulateError();
  if (errorSim.error) {
    return res.status(errorSim.code!).json({ ok: false, error: errorSim.message });
  }

  // Check for duplicate subscriptions
  const subscriptionKey = `${email}:${product.url}`;
  if (subscriptions.has(subscriptionKey)) {
    return res.status(409).json({ ok: false, error: 'already_subscribed' });
  }

  // Store subscription
  subscriptions.set(subscriptionKey, {
    email,
    product,
    timestamp: Date.now(),
  });

  console.log(`✉️  New subscription: ${email} for ${product.name} (${product.price})`);
  console.log(`📊 Total subscriptions: ${subscriptions.size}`);

  res.status(200).json({ ok: true });
});

// Debug endpoint to view subscriptions
router.get('/api/subscriptions', (req: Request, res: Response) => {
  const subs = Array.from(subscriptions.values());
  res.json({ count: subs.length, subscriptions: subs });
});

export { router as subscribeRouter };
