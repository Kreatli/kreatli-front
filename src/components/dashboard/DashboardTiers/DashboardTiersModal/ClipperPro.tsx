import { Card, CardBody, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { PRO_BOOSTS_PER_MONTH, PRO_PRICE_USD } from '../../../../constants/pro';
import { useTiersModal } from '../../../../hooks/useTiersModal';

export const ClipperPro = () => {
  const { closeModal } = useTiersModal();

  return (
    <Card>
      <CardBody className="p-5">
        <h3 className="text-medium font-semibold mb-4">Clipper Pro</h3>
        <p className="text-sm text-default-500">
          An optional plan for clippers, ${PRO_PRICE_USD} a month. It is separate from tiers: it gives you no points,
          and you can reach every tier without it.
        </p>
        <ul className="text-sm list-disc pl-4 my-2 marker:text-secondary text-default-500">
          <li>{PRO_BOOSTS_PER_MONTH} boosted applications a month, shown to the creator above the others</li>
          <li>A &quot;Pro&quot; badge in the clipper search and on your profile</li>
          <li>A review of your profile and clips when you join</li>
        </ul>
        <Link as={NextLink} href="/pro" size="sm" color="secondary" underline="hover" onClick={closeModal}>
          See Clipper Pro
        </Link>
      </CardBody>
    </Card>
  );
};
