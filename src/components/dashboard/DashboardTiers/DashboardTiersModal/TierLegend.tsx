import { Card, CardBody } from '@nextui-org/react';
import React from 'react';

import { TIER_OPTIONS } from '../../../../constants/tier';
import { TierImage } from '../../../various/TierImage';

export const TierLegend = () => {
  return (
    <Card>
      <CardBody className="p-5 flex-row flex-wrap justify-around gap-5">
        {TIER_OPTIONS.map(({ value, label }) => {
          const valueAsNumber = parseInt(value, 10);

          return (
            <div
              key={value}
              className="flex flex-col justify-center text-center px-4 py-2"
            >
              <TierImage tier={valueAsNumber} className="w-24 h-24" />
              <div className="text-xs font-semibold text-foreground-500">Tier {value}</div>
              <div className="text-md font-semibold">{label}</div>
            </div>
          );
        })}
      </CardBody>
    </Card>
  );
};
