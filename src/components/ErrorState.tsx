import React from 'react';
import { Button, EmptyState, EmptyStateActions, EmptyStateBody, EmptyStateFooter } from '@patternfly/react-core';

interface ErrorStateProps {
  /** Heading; keep it short and plain. */
  title?: string;
  /** What went wrong and, if possible, what the user can do about it. */
  message?: string;
  /** Called by the retry button. Omit to hide the button. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Shows a spinner in the retry button and disables it while a retry is in flight. */
  isRetrying?: boolean;
}

/** "Something went wrong" screen with PatternFly's danger icon and an optional retry button. */
export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'The data could not be loaded. Check your connection and try again.',
  onRetry,
  retryLabel = 'Try again',
  isRetrying = false,
}) => (
  <EmptyState titleText={title} headingLevel="h2" status="danger">
    <EmptyStateBody>{message}</EmptyStateBody>
    {onRetry && (
      <EmptyStateFooter>
        <EmptyStateActions>
          <Button
            variant="primary"
            onClick={onRetry}
            isLoading={isRetrying}
            isDisabled={isRetrying}
            spinnerAriaLabel="Retrying"
          >
            {retryLabel}
          </Button>
        </EmptyStateActions>
      </EmptyStateFooter>
    )}
  </EmptyState>
);
