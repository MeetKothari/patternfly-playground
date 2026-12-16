import React from 'react';
import { Button, EmptyState, EmptyStateActions, EmptyStateBody, EmptyStateFooter } from '@patternfly/react-core';
import CubesIcon from '@patternfly/react-icons/dist/esm/icons/cubes-icon';

interface EmptyStateViewProps {
  title: string;
  message: string;
  /** Icon component; defaults to a cube. */
  // Matches PatternFly's own `EmptyState` icon prop type.
  // oxlint-disable-next-line typescript/no-explicit-any
  icon?: React.ComponentType<any>;
  actionLabel?: string;
  onAction?: () => void;
}

/** "Nothing here yet" screen with an optional call-to-action button. */
export const EmptyStateView: React.FC<EmptyStateViewProps> = ({
  title,
  message,
  icon = CubesIcon,
  actionLabel,
  onAction,
}) => (
  <EmptyState titleText={title} headingLevel="h2" icon={icon}>
    <EmptyStateBody>{message}</EmptyStateBody>
    {actionLabel && onAction && (
      <EmptyStateFooter>
        <EmptyStateActions>
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </EmptyStateActions>
      </EmptyStateFooter>
    )}
  </EmptyState>
);
