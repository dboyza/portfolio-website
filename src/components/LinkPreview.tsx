import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@ui-sdk/react/hover-card';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { prettyUrl } from '../lib/motion';

type LinkPreviewProps = {
  href: string;
  className?: string;
  children: ReactNode;
  title: string;
  detail?: ReactNode;
  media?: ReactNode;
  download?: string;
  side?: 'top' | 'bottom';
};

// A link that previews its destination to anyone who pauses on it.
const LinkPreview = ({
  href,
  className,
  children,
  title,
  detail,
  media,
  download,
  side = 'top',
}: LinkPreviewProps) => (
  <HoverCard delay={260} closeDelay={140}>
    <HoverCardTrigger href={href} className={className} download={download}>
      {children}
    </HoverCardTrigger>
    <HoverCardContent
      side={side}
      sideOffset={12}
      collisionPadding={16}
      className="preview-card"
    >
      {media && <div className="preview-media">{media}</div>}
      <div className="preview-body">
        <p className="preview-title">{title}</p>
        {detail && <p className="preview-detail">{detail}</p>}
        <p className="preview-url">
          <ArrowUpRight size={12} aria-hidden="true" />
          <span>{prettyUrl(href)}</span>
        </p>
      </div>
    </HoverCardContent>
  </HoverCard>
);

export default LinkPreview;
