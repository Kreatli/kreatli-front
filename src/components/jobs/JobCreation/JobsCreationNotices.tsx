import { Button, Card, CardBody, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

interface ReviewNoticeProps {
  userId?: string;
}

/** Shown to creators we haven't approved yet: the API refuses their job postings until we do. */
export const ReviewNotice = ({ userId }: ReviewNoticeProps) => (
  <Card shadow="none" className="mb-6 bg-warning-50" role="status">
    <CardBody className="p-5">
      <p className="font-semibold mb-1">We&apos;re still reviewing your account</p>
      <p>
        We check every new account by hand, and you can post as soon as yours is approved. We&apos;ll email you when it
        is. You can write your job now: it&apos;s saved as a draft in this browser.
      </p>
      <p className="mt-2">
        To help us review it,{' '}
        <Link as={NextLink} href={`/profile/${userId}`} color="secondary" underline="always">
          write a short introduction post on your profile
        </Link>
        .
      </p>
    </CardBody>
  </Card>
);

interface ActionNoticeProps {
  title: string;
  text: string;
  buttonLabel: string;
  onClick: () => void;
}

export const ActionNotice = ({ title, text, buttonLabel, onClick }: ActionNoticeProps) => (
  <Card shadow="none" className="mb-6 bg-default-100">
    <CardBody className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <p className="font-semibold mb-1">{title}</p>
        <p className="text-foreground-500">{text}</p>
      </div>
      <Button variant="flat" color="secondary" className="shrink-0" onClick={onClick}>
        {buttonLabel}
      </Button>
    </CardBody>
  </Card>
);
