/** Clipper Pro. The API has to enforce the boost limits; these values are only shown in the copy. */
export const PRO_PRICE_USD = 9;
export const PRO_BOOSTS_PER_MONTH = 3;
export const PRO_BOOSTS_PER_JOB = 10;

/** Lets clippers buy Pro. To stop selling it, set NEXT_PUBLIC_PRO_OPEN=false in Vercel and redeploy. */
export const IS_PRO_OPEN = process.env.NEXT_PUBLIC_PRO_OPEN !== 'false';
