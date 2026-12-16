import type React from 'react';
import { Label } from '@patternfly/react-core';

/** PatternFly's semantic label statuses; each sets its own color and icon. */
export type LabelStatus = 'success' | 'warning' | 'danger' | 'info';

/** Default mapping, matched case-insensitively. Anything not listed renders as a neutral grey label. */
export const DEFAULT_STATUS_MAP: Readonly<Record<string, LabelStatus>> = {
  'active': 'success',
  'healthy': 'success',
  'succeeded': 'success',
  'completed': 'success',
  'done': 'success',
  'paused': 'warning',
  'pending': 'warning',
  'degraded': 'warning',
  'failed': 'danger',
  'error': 'danger',
  'cancelled': 'danger',
  'running': 'info',
  'queued': 'info',
  'in progress': 'info',
};

interface StatusLabelProps {
  /** Status text to show, e.g. "Active" or "Failed". */
  status: string;
  /** Extra or overriding mappings (lower-case keys), merged over the defaults. */
  statusMap?: Readonly<Record<string, LabelStatus>>;
  /** Smaller label for dense tables. */
  isCompact?: boolean;
}

/**
 * Looks up the label status for a status string (trimmed, case-insensitive), checking
 * `statusMap` before the defaults. Returns undefined for unknown statuses.
 */
export const resolveLabelStatus = (
  status: string,
  statusMap?: Readonly<Record<string, LabelStatus>>,
): LabelStatus | undefined => {
  const key = status.trim().toLowerCase();
  return statusMap?.[key] ?? DEFAULT_STATUS_MAP[key];
};

/** Shows a status string as a PatternFly `Label` with the matching color and icon. */
export const StatusLabel: React.FC<StatusLabelProps> = ({ status, statusMap, isCompact = false }) => (
  // An undefined status gives PatternFly's default neutral grey label.
  <Label status={resolveLabelStatus(status, statusMap)} isCompact={isCompact}>
    {status}
  </Label>
);
