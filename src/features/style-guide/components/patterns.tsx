import type React from 'react';
import { useState } from 'react';

import { ToggleRow } from '@/components/toggle-row';
import {
  FilterChip,
  Input,
  RichEmptyState,
  RowGroup,
  SkeletonList,
  StepProgress,
  Tag,
  View,
} from '@/components/ui';

import { Title } from './title';

const FILTERS = ['All', 'Active', 'Archived'];

export const Patterns = (): React.ReactElement => {
  const [filter, setFilter] = useState(FILTERS[0]);
  const [isOn, setIsOn] = useState(true);

  return (
    <>
      <Title text="Patterns" />
      <View className="gap-4">
        <View className="flex-row flex-wrap gap-2">
          <Tag label="Neutral" />
          <Tag label="Primary" tone="primary" />
          <Tag label="Success" tone="success" />
          <Tag label="Warning" tone="warning" />
          <Tag label="Danger" tone="danger" />
        </View>
        <View className="flex-row flex-wrap gap-2">
          {FILTERS.map((name) => (
            <FilterChip
              key={name}
              label={name}
              selected={name === filter}
              onPress={() => setFilter(name)}
            />
          ))}
        </View>
        <StepProgress total={4} current={1} />
        <RowGroup
          title="Rows"
          items={[
            { icon: 'mail-outline', label: 'Email', value: 'ada@example.com' },
            { icon: 'card-outline', label: 'Plan', onPress: () => undefined },
            {
              icon: 'trash-outline',
              label: 'Delete',
              danger: true,
              onPress: () => undefined,
            },
          ]}
        />
        <ToggleRow
          label="Notifications"
          description="A setting that is on or off"
          checked={isOn}
          onChange={setIsOn}
        />
        <Input label="Multiline" placeholder="A few lines" multiline />
        <SkeletonList rows={2} />
        <RichEmptyState
          icon="search-outline"
          title="No results"
          message="Try another word or clear the filters."
          primaryAction={{ label: 'Clear filters', onPress: () => undefined }}
        />
      </View>
    </>
  );
};
