import { Button, Card, CardBody, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

/** Shown to creators whose account we turned down: the API refuses their job postings. */
export const RejectedNotice = () => (
  <Card shadow="none" className="mb-6 bg-warning-50" role="status">
    <CardBody className="p-5">
      <p className="font-semibold mb-1">You can&apos;t post jobs with this account yet</p>
      <p>
        We emailed you what we need from you. If you can&apos;t find it,{' '}
        <Link as={NextLink} href="/contact" color="secondary" underline="always">
          contact us
        </Link>
        . Anything you write here is saved as a draft in this browser.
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
