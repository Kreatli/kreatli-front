import { Accordion, AccordionItem } from '@nextui-org/react';
import React from 'react';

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
    answer: 'No. Posting a job, applying and chatting are free. There is a monthly limit on jobs, applications and connection requests, which grows as you move up the tiers. You can buy points to move up faster, but you do not have to.',
  },
  {
    question: 'How do I find work as a clipper?',
    answer: 'Browse the open jobs, where you see the pay, skills and platform for each one, and apply to the ones that fit. You can also ask for an email when new jobs are posted. Jobs stay open for 30 days unless the creator renews them.',
  },
  {
    question: 'How do clippers get paid?',
    answer: 'The creator sets the pay when they post the job: per clip, project, hour, month or year. You agree the details in chat, and the creator pays you directly. Kreatli Marketplace does not hold the money, so agree when and how you get paid before you start.',
  },
  {
    question: 'What are tiers?',
    answer: 'Tiers show how active you are on Kreatli Marketplace. You earn points for things like posting, applying and completing jobs. Higher tiers raise your monthly limits and make your profile or jobs more visible.',
  },
  {
    question: 'Can I buy points?',
    answer: 'Yes. Points move you up the tiers faster, which raises your monthly limits. They are optional.',
  },
  {
    question: 'Is my personal information safe on Kreatli Marketplace?',
    answer: 'Absolutely. We prioritize the security and privacy of our users. Your personal information is kept confidential and is only used for platform-related interactions within the clipping marketplace.',
  },
  {
    question: 'What is Kreatli Marketplace Premium?',
    answer: 'A paid plan we are working on. It is not available yet, and you do not need it to post jobs or apply.',
  },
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
