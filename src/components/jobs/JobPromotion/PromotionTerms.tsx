import React from 'react';

import {
  PROMOTION_DAYS,
  PROMOTION_MIN_APPLICATIONS,
  PROMOTION_PRICE_USD,
  PROMOTION_SLOTS,
} from '../../../constants/promotion';

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-large font-semibold mt-3 mb-2">{children}</h3>
);

const Text = ({ children }: { children: React.ReactNode }) => <p className="text-foreground-500 mb-2">{children}</p>;

/** The promoted jobs part of the terms. The rules describe what the API does, so change them together. */
export const PromotionTerms = () => (
  <section id="promoted-jobs" className="scroll-mt-24">
    <h2 className="text-xl font-semibold mt-4 mb-2">Promoted jobs</h2>
    <Text>
      Posting a job is free. Creators can also pay to promote an open job. This section applies if you do. If it says
      something different from the rest of these terms, this section counts.
    </Text>

    <Heading>What you get</Heading>
    <Text>
      We show your job above other jobs for {PROMOTION_DAYS} days, with a &quot;Promoted&quot; label. We promote up to{' '}
      {PROMOTION_SLOTS} jobs at a time, and the one promoted first is on top. When someone searches or filters, we show
      promoted jobs only if they match. You see your job&apos;s views and applications in My jobs. A promoted job is not
      a recommendation from us.
    </Text>

    <Heading>Price and payment</Heading>
    <Text>
      A promotion costs ${PROMOTION_PRICE_USD}, paid once. It doesn&apos;t renew. You see the full amount, with any tax,
      before you pay. The {PROMOTION_DAYS} days start when your payment goes through. Stripe handles the payment, so we
      never see your full card number.
    </Text>

    <Heading>No guarantee, but free extra days</Heading>
    <Text>
      We don&apos;t promise a number of views, applications or hires. If your job gets fewer than{' '}
      {PROMOTION_MIN_APPLICATIONS} applications in its first {PROMOTION_DAYS} days, we promote it for another{' '}
      {PROMOTION_DAYS} days for free, once. The job has to be open for this. Withdrawn
      applications don&apos;t count.
    </Text>

    <Heading>Rules for promoted jobs</Heading>
    <ul className="list-disc list-inside mb-2 text-foreground-500">
      <li>Clippers must never pay a fee, deposit or purchase to take part.</li>
      <li>The pay rule must be in the post, and must not change after someone posts a clip.</li>
      <li>You must have the right to the videos and music you ask clippers to use.</li>
      <li>Gambling, adult content and promises of income are not allowed.</li>
    </ul>
    <Text>You pay clippers yourself. Kreatli doesn&apos;t hold, send or guarantee those payments.</Text>

    <Heading>When a promotion ends early, and refunds</Heading>
    <ul className="list-disc list-inside mb-2 text-foreground-500">
      <li>
        If you close the job or hire a clipper for it, the job closes and its promotion ends. We don&apos;t refund the
        days you haven&apos;t used.
      </li>
      <li>If the job breaks these rules, or we block your account, we can end the promotion without a refund.</li>
      <li>If we end it for any other reason, we refund you in full.</li>
      <li>If you pay after the job was closed, so that it was never promoted, we refund you in full.</li>
    </ul>
    <Text>
      Questions or complaints? Email support@kreatli.com. We answer within 14 days. Nothing in this section takes away
      rights you have by law.
    </Text>
  </section>
);
