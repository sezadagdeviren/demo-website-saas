import { Request, Response } from 'express';
import { handleStripeWebhook } from '../services/webhookService';

// Stripe webhook handler
export const stripeWebhook = async (req: Request, res: Response) => {
  return handleStripeWebhook(req, res);
};
