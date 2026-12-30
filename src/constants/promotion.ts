/**
 * Shows the "Promote" button and per-view pay. Leave it off until the API supports both.
 */
export const ARE_PROMOTIONS_OPEN = process.env.NEXT_PUBLIC_PROMOTIONS_OPEN === 'true';

// The API sets the real price and limits; these are only shown in the copy.
export const PROMOTION_PRICE_USD = 99;
export const PROMOTION_DAYS = 30;
export const PROMOTION_MIN_APPLICATIONS = 20;
export const PROMOTION_SLOTS = 3;
