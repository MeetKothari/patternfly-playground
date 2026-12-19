import React from 'react';
import { Bullseye, Card, CardBody, CardTitle, Flex, FlexItem, Skeleton, Spinner, Stack } from '@patternfly/react-core';

export type LoadingVariant = 'spinner' | 'table' | 'card';

interface LoadingStateProps {
  /** `spinner` for a whole page or panel, `table` and `card` for skeletons shaped like what's coming. */
  variant?: LoadingVariant;
  /** Accessible name announced to screen readers, e.g. "Loading pipelines". */
  label?: string;
  /** Skeleton rows for the `table` variant (not counting the header row). */
  rows?: number;
  /** Skeleton columns for the `table` variant. */
  columns?: number;
}

/** Placeholder shown while data loads: a centered spinner, or a skeleton table or card. */
export const LoadingState: React.FC<LoadingStateProps> = ({
  variant = 'spinner',
  label = 'Loading',
  rows = 5,
  columns = 4,
}) => {
  if (variant === 'spinner') {
    return (
      <Bullseye>
        <Spinner size="xl" aria-label={label} />
      </Bullseye>
    );
  }

  // One accessible name on the wrapper; the skeleton blocks themselves are decoration.
  // <output> would only allow phrasing content, and the skeletons are block-level.
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    <div role="status" aria-busy="true" aria-label={label}>
      {variant === 'card' ? (
        <Card isFullHeight aria-hidden="true">
          <CardTitle>
            <Skeleton width="40%" />
          </CardTitle>
          <CardBody>
            <Stack hasGutter>
              <Skeleton fontSize="3xl" width="30%" />
              <Skeleton width="60%" />
            </Stack>
          </CardBody>
        </Card>
      ) : (
        <Stack hasGutter aria-hidden="true">
          {Array.from({ length: rows + 1 }, (_row, r) => (
            <Flex key={r} flexWrap={{ default: 'nowrap' }}>
              {Array.from({ length: columns }, (_cell, c) => (
                <FlexItem key={c} flex={{ default: 'flex_1' }}>
                  <Skeleton fontSize={r === 0 ? 'md' : 'sm'} width={r === 0 ? '60%' : '90%'} />
                </FlexItem>
              ))}
            </Flex>
          ))}
        </Stack>
      )}
    </div>
  );
};
