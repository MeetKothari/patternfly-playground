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
}

/** A card with one big number and an optional up/down trend. */
export const StatCard: React.FC<StatCardProps> = ({ title, value, changePct, footer }) => {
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
      </CardBody>
      {footer && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
};
