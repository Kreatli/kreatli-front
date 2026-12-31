/**
 * Lets creators promote a job. To stop selling it, set NEXT_PUBLIC_PROMOTIONS_OPEN=false in Vercel and redeploy. Jobs
 * that are already promoted stay on top until their days are over.
 */
export const ARE_PROMOTIONS_OPEN = process.env.NEXT_PUBLIC_PROMOTIONS_OPEN !== 'false';

// The API sets the real price and limits; these are only shown in the copy.
export const PROMOTION_PRICE_USD = 99;
export const PROMOTION_DAYS = 30;
export const PROMOTION_MIN_APPLICATIONS = 20;
export const PROMOTION_SLOTS = 3;
