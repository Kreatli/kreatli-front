import React from 'react';
import { Control, FieldErrors } from 'react-hook-form';

import { NICHE_OPTIONS, PLATFORM_OPTIONS } from '../../../constants/clipping';
import { SKILL_OPTIONS } from '../../../constants/skills';
import { Tag } from '../../various/Tag';
import { DefaultValues } from './constants';

interface Props {
  control: Control<DefaultValues>;
  errors: FieldErrors<DefaultValues>;
}

export const JobsCreationStep2 = ({ control, errors }: Props) => {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="mb-2 font-semibold">Skills</h3>
        <Tag.Group name="skills" max={3} control={control} rules={{ required: 'Choose at least one skill' }}>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map((area) => (
              <Tag key={area.value} value={area.value} status={errors.skills && 'danger'}>
                {area.label}
              </Tag>
            ))}
          </div>
        </Tag.Group>
        {errors.skills && <p className="mt-2 text-sm text-danger">{errors.skills.message}</p>}
      </div>
      <div>
        <h3 className="mb-2 font-semibold">Where do your videos come from? (optional)</h3>
        <Tag.Group name="platforms" control={control}>
          <div className="flex flex-wrap gap-2">
            {PLATFORM_OPTIONS.map(({ label, value }) => (
              <Tag key={value} value={value}>
                {label}
              </Tag>
            ))}
          </div>
        </Tag.Group>
      </div>
      <div>
        <h3 className="mb-2 font-semibold">What are they about? (optional)</h3>
        <Tag.Group name="niches" control={control}>
          <div className="flex flex-wrap gap-2">
            {NICHE_OPTIONS.map(({ label, value }) => (
              <Tag key={value} value={value}>
                {label}
              </Tag>
            ))}
          </div>
        </Tag.Group>
      </div>
    </div>
  );
};
