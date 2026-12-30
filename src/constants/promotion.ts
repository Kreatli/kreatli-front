/**
 * Shows the "Promote" button and per-view pay, with their terms. Leave it off until the API that supports both is
 * live and has a price from Stripe (see "Promoted jobs" in its README).
 */
export const ARE_PROMOTIONS_OPEN = process.env.NEXT_PUBLIC_PROMOTIONS_OPEN === 'true';

// The API sets the real price and limits; these are only shown in the copy.
export const PROMOTION_PRICE_USD = 99;
export const PROMOTION_DAYS = 30;
export const PROMOTION_MIN_APPLICATIONS = 20;
export const PROMOTION_SLOTS = 3;
