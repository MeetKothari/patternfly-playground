import React, { useEffect, useId } from 'react';
import {
  Drawer,
  DrawerActions,
  DrawerCloseButton,
  DrawerContent,
  DrawerContentBody,
  DrawerHead,
  DrawerPanelBody,
  DrawerPanelContent,
  Title,
} from '@patternfly/react-core';

interface DetailDrawerProps {
  /** Whether the panel is showing. */
  isOpen: boolean;
  /** Panel heading, also used as the panel's accessible name. */
  title: React.ReactNode;
  /** Called by the close button and by Escape while focus is in the panel. */
  onClose: () => void;
  /** Panel body: the selected item's details. */
  details: React.ReactNode;
  /** Push the main content aside instead of overlaying it. Defaults to overlay. */
  isInline?: boolean;
  /** Main page content the drawer sits beside (usually a table). */
  children: React.ReactNode;
}

/**
 * Panel heading that takes focus when it mounts and gives it back when it unmounts. PatternFly only mounts
 * the panel's children while it is expanded, so this runs each time the drawer opens and closes.
 */
const PanelTitle: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  useEffect(() => {
    const previous = document.activeElement;
    // preventScroll: the panel is still sliding in, and a scrolling focus would shift the page sideways.
    document.getElementById(id)?.focus({ preventScroll: true });
    // Hand focus back (e.g. to the table row) when the panel closes.
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [id]);
  return (
    <Title headingLevel="h2" size="xl" id={id} tabIndex={-1}>
      {children}
    </Title>
  );
};

/**
 * Side drawer for showing one item's details next to a list. Focus moves to the heading when it opens
 * and back where it was when it closes; Escape or the close button closes it.
 */
export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  isOpen,
  title,
  onClose,
  details,
  isInline = false,
  children,
}) => {
  const titleId = useId();

  const panel = (
    <DrawerPanelContent
      aria-labelledby={titleId}
      widths={{ default: 'width_100', lg: 'width_33' }}
      onKeyDown={(event: React.KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      }}
    >
      <DrawerHead>
        <PanelTitle id={titleId}>{title}</PanelTitle>
        <DrawerActions>
          <DrawerCloseButton onClose={onClose} aria-label="Close details" />
        </DrawerActions>
      </DrawerHead>
      <DrawerPanelBody>{details}</DrawerPanelBody>
    </DrawerPanelContent>
  );

  return (
    <Drawer isExpanded={isOpen} isInline={isInline}>
      <DrawerContent panelContent={panel}>
        <DrawerContentBody>{children}</DrawerContentBody>
      </DrawerContent>
    </Drawer>
  );
};
