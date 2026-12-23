/* eslint-disable @typescript-eslint/indent */
import { omit, without } from 'ramda';
import React from 'react';

import { AVAILABILITY_OPTIONS, DURATION_OPTIONS } from '../../../constants/availability';
import { NICHE_OPTIONS, PLATFORM_OPTIONS } from '../../../constants/clipping';
import { LOCATION_OPTIONS } from '../../../constants/location';
import { ARE_PROFILES_PUBLIC } from '../../../constants/publicProfiles';
import { SKILL_DESCRIPTIONS, SKILL_EMOJIS, SKILL_LABELS, SKILLS } from '../../../constants/skills';
import { useSession } from '../../../hooks/useSession';
import { Api } from '../../../typings/api';
import { Skill } from '../../../typings/skill';
import { FiltersPanel } from '../../various/FiltersPanel';
import { Menu } from '../../various/Menu';

interface Props {
  /** How many results match right now. */
  count?: number;
  isOpen: boolean;
  isMobile: boolean;
  filters: Api.GetParams['/job-offers'];
  onClose: () => void;
  onChange: (filters: Api.GetParams['/job-offers']) => void;
}

export const JobsListingFilters = ({ count, filters, isOpen, isMobile, onChange, onClose }: Props) => {
  const { isSignedIn } = useSession();
  const handleFilterSelect = (key: any) => (values: string[]) => {
    if (key === 'availability' && !values.includes('project-base')) {
      if (values.length === 0) {
        return onChange(omit([key, 'availabilityDuration'], filters));
      }

      return onChange(omit(['availabilityDuration'], { ...filters, [key]: values }));
    }

    if (values.length === 0) {
      return onChange(omit([key], filters));
    }

    onChange({
      ...filters,
      [key]: values,
    });
  };

  const handleSkillSelect = (skill: Skill) => () => {
    const normalizedSkills = [filters.skills ?? []].flat();

    onChange({
      ...filters,
      skills: normalizedSkills.includes(skill) ? without([skill], normalizedSkills) : [...normalizedSkills, skill],
    });
  };

  const filterOptions = React.useMemo(() => {
    return [
      {
        key: 'platforms',
        icon: 'addVideo',
        label: 'Platform',
        selectionMode: 'multiple',
        selectedKeys: new Set([filters.platforms ?? []].flat()),
        options: PLATFORM_OPTIONS,
      },
      {
        key: 'niches',
        icon: 'star',
        label: 'Niche',
        selectionMode: 'multiple',
        selectedKeys: new Set([filters.niches ?? []].flat()),
        options: NICHE_OPTIONS,
      },
      {
        key: 'location',
        icon: 'location',
        label: 'Location',
        selectionMode: 'multiple',
        selectedKeys: new Set([filters.location ?? []].flat()),
        options: LOCATION_OPTIONS,
      },
      {
        key: 'availability',
        icon: 'calendar',
        label: 'Availability',
        selectionMode: 'single',
        selectedKeys: new Set([filters.availability ?? []].flat()),
        options: AVAILABILITY_OPTIONS,
      },
      ...(filters.availability?.includes('project-base')
        ? ([
            {
              key: 'availabilityDuration',
              icon: 'time',
              label: 'Duration',
              selectionMode: 'multiple',
              selectedKeys: new Set([filters.availabilityDuration ?? []].flat()),
              options: DURATION_OPTIONS,
            },
          ] as const)
        : []),
    ] as const;
  }, [filters.availability, filters.availabilityDuration, filters.location, filters.niches, filters.platforms]);

  const hasFilters = Object.keys(filters).length > 0;

  return (
    <FiltersPanel
      isMobile={isMobile}
      isOpen={isOpen}
      applyLabel={count === undefined ? 'Show results' : `Show ${count} job${count === 1 ? '' : 's'}`}
      onClear={hasFilters ? () => onChange({}) : undefined}
      onClose={onClose}
    >
      <Menu>
        <Menu.Group>
          <Menu.Item
            href="/jobs"
            icon="suitcase"
            label="Jobs"
            description="Find creators to work with"
          />
          {(isSignedIn || ARE_PROFILES_PUBLIC) && (
            <Menu.Item
              href="/professionals"
              icon="group"
              label="Clippers"
              description="Find clippers and editors to work with"
            />
          )}
        </Menu.Group>
        <Menu.Group title="Skills">
          {Object.values(SKILLS).map((key) => (
            <Menu.Item
              key={key}
              isSelected={filters.skills?.includes(key)}
              label={SKILL_LABELS[key]}
              emoji={SKILL_EMOJIS[key]}
              description={SKILL_DESCRIPTIONS[key]}
              onClick={handleSkillSelect(key)}
            />
          ))}
        </Menu.Group>
        <Menu.Group title="Filters">
          {filterOptions.map(({ key, label, icon, options, selectionMode, selectedKeys }) => (
            <Menu.Item
              key={key}
              isSelected={Object.keys(filters).includes(key)}
              label={label}
              icon={icon}
              options={options}
              selectionMode={selectionMode}
              selectedKeys={selectedKeys}
              onSelect={handleFilterSelect(key)}
            />
          ))}
        </Menu.Group>
      </Menu>
    </FiltersPanel>
  );
};
