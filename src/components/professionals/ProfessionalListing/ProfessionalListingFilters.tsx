import { omit, without } from 'ramda';
import React from 'react';

import { COUNTRIES } from '../../../constants/countries';
import { SKILL_DESCRIPTIONS, SKILL_EMOJIS, SKILL_LABELS, SKILL_LEVEL_OPTIONS, SKILLS } from '../../../constants/skills';
import { TIER_OPTIONS } from '../../../constants/tier';
import { Api } from '../../../typings/api';
import { Skill } from '../../../typings/skill';
import { FiltersPanel } from '../../various/FiltersPanel';
import { Menu } from '../../various/Menu';

interface Props {
  /** How many results match right now. */
  count?: number;
  isOpen: boolean;
  isMobile: boolean;
  filters: Api.GetParams['/professionals'];
  onClose: () => void;
  onChange: (filters: Api.GetParams['/professionals']) => void;
}

export const ProfessionalListingFilters = ({ count, filters, isOpen, isMobile, onChange, onClose }: Props) => {
  const handleFilterSelect = (key: any) => (values: string[]) => {
    if (values.length === 0) {
      return onChange(omit([key], filters));
    }

    return onChange({
      ...filters,
      [key]: values,
    });
  };

  const handleSkillClick = (skill: Skill) => () => {
    const normalizedSkills = [filters.skills ?? []].flat();

    onChange({
      ...filters,
      skills: normalizedSkills.includes(skill) ? without([skill], normalizedSkills) : [...normalizedSkills, skill],
    });
  };

  const filterOptions = React.useMemo(() => {
    return [
      {
        key: 'skillLevel',
        icon: 'ranking',
        label: 'Skill level',
        selectionMode: 'single',
        selectedKeys: new Set([filters.skillLevel ?? []].flat()),
        options: SKILL_LEVEL_OPTIONS,
      },
      {
        key: 'tier',
        icon: 'diamond',
        label: 'Tier',
        selectionMode: 'multiple',
        selectedKeys: new Set([filters.tier ?? []].flat()),
        options: TIER_OPTIONS,
      },
      {
        key: 'location',
        icon: 'location',
        label: 'Location',
        selectionMode: 'multiple',
        selectedKeys: new Set([filters.location ?? []].flat()),
        options: COUNTRIES,
      },
    ] as const;
  }, [filters.location, filters.skillLevel, filters.tier]);

  const hasFilters = Object.keys(filters).length > 0;

  return (
    <FiltersPanel
      isMobile={isMobile}
      isOpen={isOpen}
      applyLabel={count === undefined ? 'Show results' : `Show ${count} clipper${count === 1 ? '' : 's'}`}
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
          <Menu.Item
            href="/professionals"
            icon="group"
            label="Clippers"
            description="Find clippers and editors to work with"
          />
        </Menu.Group>
        <Menu.Group title="Skills">
          {Object.values(SKILLS).map((key) => (
            <Menu.Item
              key={key}
              isSelected={filters.skills?.includes(key)}
              label={SKILL_LABELS[key]}
              emoji={SKILL_EMOJIS[key]}
              description={SKILL_DESCRIPTIONS[key]}
              onClick={handleSkillClick(key)}
            />
          ))}
        </Menu.Group>
        <Menu.Group title="Filters">
          {filterOptions.map(({ selectedKeys, key, label, icon, options, selectionMode }) => (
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
