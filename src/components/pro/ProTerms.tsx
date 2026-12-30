import { Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { PRO_BOOSTS_PER_JOB, PRO_BOOSTS_PER_MONTH, PRO_PRICE_USD } from '../../constants/pro';

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-large font-semibold mt-3 mb-2">{children}</h3>
);

const Text = ({ children }: { children: React.ReactNode }) => <p className="text-foreground-500 mb-2">{children}</p>;

/** The Clipper Pro part of the terms. The rules describe what the API does, so change them together. */
export const ProTerms = () => (
  <section id="clipper-pro" className="scroll-mt-24">
    <h2 className="text-xl font-semibold mt-4 mb-2">Clipper Pro</h2>
    <Text>
      Clipper Pro is an optional paid plan for clippers. You don&apos;t need it to apply for jobs or to get hired. This
      section applies if you buy it. If it says something different from the rest of these terms, this section counts.
    </Text>

    <Heading>What you get</Heading>
    <ul className="list-disc list-inside mb-2 text-foreground-500">
      <li>
        {PRO_BOOSTS_PER_MONTH} boosts for each month you pay for. A boosted application is shown to the creator above
        the others, with a &quot;Boosted&quot; label, until the creator decides on it.
      </li>
      <li>A &quot;Pro&quot; badge in the clipper search and on your profile, while your plan is paid for.</li>
      <li>One review of your profile and sample clips, the first time you join. We send it by email.</li>
    </ul>
    <Text>Pro helps creators notice you. It does not guarantee replies, jobs or income.</Text>

    <Heading>How boosts work</Heading>
    <ul className="list-disc list-inside mb-2 text-foreground-500">
      <li>You choose to boost an application when you send it. You can&apos;t add a boost later.</li>
      <li>A job takes up to {PRO_BOOSTS_PER_JOB} boosts. If they are all taken, you keep yours for another job.</li>
      <li>Boosts you don&apos;t use don&apos;t carry over to the next month.</li>
      <li>You don&apos;t get a boost back if you withdraw your application or the creator turns it down.</li>
      <li>If the creator cancels a job you boosted this month, you get that boost back.</li>
    </ul>

    <Heading>How we order applications and profiles</Heading>
    <Text>
      Paying for Clipper Pro changes the order in one place only: a creator sees boosted applications first, with the
      earliest boost on top. The other applications follow in the order they were sent. The clipper search is ordered by
      activity points, which you can&apos;t buy, and the &quot;Pro&quot; badge does not change that order. Neither the
      badge nor a boost is a recommendation from us.
    </Text>

    <Heading>Price and payment</Heading>
    <Text>
      Clipper Pro costs ${PRO_PRICE_USD} a month. You see the full amount, with any tax, before you pay. The plan
      starts when your payment goes through. It renews every month, and we charge the same card, until you cancel.
      Stripe handles the payments, so we never see your full card number.
    </Text>
    <Text>
      If a payment fails, your boosts and badge are paused until you update your card. Applications you already boosted
      stay boosted. If the payment keeps failing, your plan can end.
    </Text>
    <Text>
      If we raise the price or remove something from the plan, we email you at least 30 days before it applies to you.
      You can cancel before then.
    </Text>

    <Heading>Cancelling</Heading>
    <Text>
      You can cancel at any time on the{' '}
      <Link as={NextLink} href="/pro" color="secondary" underline="always">
        Clipper Pro page
      </Link>
      , under &quot;Manage plan&quot;. You keep Pro until the end of the month you paid for, and you are not charged
      again.
    </Text>

    <Heading>Refunds</Heading>
    <Text>
      We don&apos;t give refunds for Clipper Pro. That includes a month you cancel partway through and boosts you
      didn&apos;t use. The only exception is when the law where you live gives you a right to a refund. To ask for one,
      email support@kreatli.com from the address on your account.
    </Text>

    <Heading>When we can end your plan</Heading>
    <Text>
      If we block your account for breaking our rules, or you ask us to delete it, your plan ends right away and you are
      not charged again. If we stop offering Clipper Pro, we stop charging you and you keep it until the end of the
      month you paid for.
    </Text>

    <Heading>Problems and complaints</Heading>
    <Text>
      Email support@kreatli.com and tell us what went wrong. We answer within 14 days. Nothing in this section takes
      away rights you have under the consumer law of the country you live in.
    </Text>
  </section>
);
