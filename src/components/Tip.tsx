import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/react/tooltip';
import type { ReactElement } from 'react';

type TipProps = {
  label: string;
  children: ReactElement<Record<string, unknown>>;
  side?: 'top' | 'bottom' | 'left' | 'right';
};

// A plain-text hint for any focusable control.
const Tip = ({ label, children, side = 'top' }: TipProps) => (
  <Tooltip delay={350}>
    <TooltipTrigger render={children} />
    <TooltipContent
      side={side}
      sideOffset={10}
      collisionPadding={12}
      className="tip"
    >
      {label}
    </TooltipContent>
  </Tooltip>
);

export default Tip;
