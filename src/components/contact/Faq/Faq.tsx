import { Accordion, AccordionItem } from '@nextui-org/react';
import React from 'react';

import { IS_PER_VIEW_PAY_OPEN } from '../../../constants/payment';
import { IS_PRO_OPEN, PRO_BOOSTS_PER_MONTH, PRO_PRICE_USD } from '../../../constants/pro';
import {
  ARE_PROMOTIONS_OPEN,
  PROMOTION_DAYS,
  PROMOTION_PRICE_USD,
  PROMOTION_SLOTS,
} from '../../../constants/promotion';

export const faqItems = [
  {
    question: 'How do I join Kreatli Marketplace?',
    answer: 'Sign up as a creator or a clipper with Google or your email. Creators can then post a job. Clippers pick their skills, and add a photo, a short bio and sample clips before their first application.',
  },
  {
    question: 'Does Kreatli Marketplace check clippers before they join?',
    answer: 'No. Clippers confirm their email address and can then apply for jobs, so you decide who is right for you. Each profile lists the clipper\'s skills, experience and portfolio, and creators can leave a review when a job is done. Before you hire, look at recent clips in your niche and start with a short paid test. We can block accounts that send spam or break our rules, so please contact us if something looks wrong.',
  },
  {
    question: 'Does it cost anything to post a job or apply?',
    answer: `No. Posting a job, applying and chatting are free. Creators can post as many jobs as they like. There is a monthly limit on applications and connection requests, which grows as you move up the tiers.${IS_PRO_OPEN ? ' Clippers can also buy Clipper Pro, which is optional.' : ''}${ARE_PROMOTIONS_OPEN ? ` Creators can pay $${PROMOTION_PRICE_USD} to promote a job, which is optional too.` : ''}`,
  },
  {
    question: 'How do I find work as a clipper?',
    answer: 'Browse the open jobs, where you see the pay, skills and platform for each one, and apply to the ones that fit. You can also ask for an email when new jobs are posted. Jobs stay open for 30 days unless the creator renews them.',
  },
  {
    question: 'How do clippers get paid?',
    answer: `The creator sets the pay when they post the job: per clip, project, hour${IS_PER_VIEW_PAY_OPEN ? ', 1,000 views' : ''}, month or year. You agree the details in chat, and the creator pays you directly. Kreatli Marketplace does not hold the money, so agree when and how you get paid before you start.`,
  },
  {
    question: 'What are tiers?',
    answer: 'Tiers show how active you are on Kreatli Marketplace. You earn points for things like posting, applying and completing jobs. Higher tiers raise your monthly limits, and clippers with more points show higher in the clipper search.',
  },
  {
    question: 'Can I buy points?',
    answer: 'No. You earn points by being active: posting jobs, applying, getting hired and completing work.',
  },
  {
    question: 'Is my personal information safe on Kreatli Marketplace?',
    answer: 'Absolutely. We prioritize the security and privacy of our users. Your personal information is kept confidential and is only used for platform-related interactions within the clipping marketplace.',
  },
  ...(ARE_PROMOTIONS_OPEN
    ? [
      {
        question: 'What does "Promoted" on a job mean?',
        answer:
          `The creator paid $${PROMOTION_PRICE_USD} to show the job above others for ${PROMOTION_DAYS} days. At most ` +
          `${PROMOTION_SLOTS} jobs are promoted at a time. It is not a recommendation from Kreatli, so check the pay ` +
          'and the details as you would for any other job.',
      },
    ]
    : []),
  ...(IS_PRO_OPEN
    ? [
      {
        question: 'What is Clipper Pro?',
        answer:
          `An optional plan for clippers that costs $${PRO_PRICE_USD} a month. You get ${PRO_BOOSTS_PER_MONTH} ` +
          'boosted applications a month, shown above the others with a "Boosted" label, a "Pro" badge, and a review ' +
          'of your profile and clips when you join. You do not need it to apply or get hired. Cancel at any time.',
      },
      {
        question: 'Do "Pro" and "Boosted" mean Kreatli recommends a clipper?',
        answer: 'No. They mean the clipper pays for Clipper Pro. Look at their clips and reviews as you would for anyone else.',
      },
    ]
    : [
      {
        question: 'What is Kreatli Marketplace Premium?',
        answer: 'A paid plan we are working on. It is not available yet, and you do not need it to post jobs or apply.',
      },
    ]),
];

export const Faq = () => {
  return (
    <div className="w-full text-left">
      {/* keepContentMounted keeps collapsed answers in the server-rendered HTML for search engines */}
      <Accordion keepContentMounted>
        {faqItems.map(({ question, answer }) => (
          <AccordionItem
            key={question}
            title={question}
            aria-label={question}
          >
            <p className="text-foreground-500">{answer}</p>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};
