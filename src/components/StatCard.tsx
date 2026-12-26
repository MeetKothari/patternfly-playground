import React from 'react';
import { Card, CardBody, CardFooter, CardTitle, Content, Label } from '@patternfly/react-core';
import ArrowUpIcon from '@patternfly/react-icons/dist/esm/icons/arrow-up-icon';
import ArrowDownIcon from '@patternfly/react-icons/dist/esm/icons/arrow-down-icon';

interface StatCardProps {
  title: string;
  value: string | number;
  /** Change since the last period, e.g. 12 for +12%. Omit to hide the trend label. */
  changePct?: number;
  /** Small text under the number, e.g. "vs. last week". */
  footer?: string;
  /** Recent values, oldest first, drawn as a small trend line under the number. Needs at least two points. */
  sparkline?: number[];
  /** Accessible description of the sparkline. Defaults to "<title> trend". */
  sparklineLabel?: string;
}

const SPARK_WIDTH = 120;
const SPARK_HEIGHT = 32;

/** Turns values into SVG polyline points that fill a SPARK_WIDTH x SPARK_HEIGHT box. */
const toPoints = (values: number[]): string => {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const step = SPARK_WIDTH / (values.length - 1);
  // Keep a 2px margin so the stroke is not clipped at the top and bottom.
  return values
    .map(
      (v, i) => `${(i * step).toFixed(1)},${(SPARK_HEIGHT - 2 - ((v - min) / range) * (SPARK_HEIGHT - 4)).toFixed(1)}`,
    )
    .join(' ');
};

/** A card with one big number, an optional up/down trend label and an optional sparkline. */
export const StatCard: React.FC<StatCardProps> = ({ title, value, changePct, footer, sparkline, sparklineLabel }) => {
  const isUp = changePct !== undefined && changePct >= 0;

  return (
    <Card isFullHeight>
      <CardTitle>{title}</CardTitle>
      <CardBody>
        <Content component="p" style={{ fontSize: 'var(--pf-t--global--font--size--heading--h1)', fontWeight: 600 }}>
          {value}
        </Content>
        {changePct !== undefined && (
          <Label color={isUp ? 'green' : 'red'} icon={isUp ? <ArrowUpIcon /> : <ArrowDownIcon />}>
            {isUp ? '+' : ''}
            {changePct}%
          </Label>
        )}
        {sparkline && sparkline.length >= 2 && (
          <svg
            role="img"
            aria-label={sparklineLabel ?? `${title} trend`}
            viewBox={`0 0 ${SPARK_WIDTH} ${SPARK_HEIGHT}`}
            width="100%"
            height={SPARK_HEIGHT}
            preserveAspectRatio="none"
            style={{ display: 'block', marginBlockStart: 'var(--pf-t--global--spacer--sm)' }}
          >
            <polyline
              points={toPoints(sparkline)}
              fill="none"
              stroke="var(--pf-t--global--color--brand--default)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
      </CardBody>
      {footer && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
};
