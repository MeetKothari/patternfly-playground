import type React from 'react';
import { Breadcrumb, BreadcrumbItem, Content, Split, SplitItem, Stack, StackItem, Title } from '@patternfly/react-core';

export interface BreadcrumbLink {
  label: string;
  /** Link target. Omit for the current page (the last crumb). */
  to?: string;
}

interface PageHeaderProps {
  /** Page title, rendered as the page's h1. */
  title: string;
  /** One or two sentences under the title. */
  description?: React.ReactNode;
  /** Trail from the root to this page; the last item is marked as the current page. */
  breadcrumbs?: BreadcrumbLink[];
  /** Buttons shown on the right of the title, wrapping under it on narrow screens. */
  actions?: React.ReactNode;
}

/** Top of a page: optional breadcrumb, an h1 title with a description, and action buttons. */
export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, breadcrumbs, actions }) => (
  <Stack hasGutter>
    {breadcrumbs && breadcrumbs.length > 0 && (
      <StackItem>
        <Breadcrumb>
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <BreadcrumbItem
                key={`${crumb.label}-${crumb.to ?? 'current'}`}
                to={isLast ? undefined : crumb.to}
                isActive={isLast}
                // PatternFly only sets aria-current on links, so mark the plain-text current crumb here.
                aria-current={isLast ? 'page' : undefined}
              >
                {crumb.label}
              </BreadcrumbItem>
            );
          })}
        </Breadcrumb>
      </StackItem>
    )}
    <StackItem>
      <Split hasGutter isWrappable>
        <SplitItem isFilled>
          <Title headingLevel="h1">{title}</Title>
          {description && <Content component="p">{description}</Content>}
        </SplitItem>
        {actions && <SplitItem>{actions}</SplitItem>}
      </Split>
    </StackItem>
  </Stack>
);
