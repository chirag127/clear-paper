// Icon-only button. The label prop is required: it becomes the aria-label
// and the Tooltip text, so every icon-only button has an accessible name and
// a visible text hint on hover and keyboard focus.
import type { ComponentProps, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface IconButtonProps extends Omit<ComponentProps<typeof Button>, 'children' | 'aria-label'> {
  /** Accessible name and tooltip text. Required. */
  label: string;
  /** The icon, usually a lucide-react element. It is hidden from assistive tech. */
  icon: ReactNode;
  /** Optional keyboard shortcut hint shown in the tooltip, for example "Ctrl+K". */
  shortcut?: string;
  /** Side of the trigger the tooltip opens on. */
  tooltipSide?: 'top' | 'right' | 'bottom' | 'left';
  /** Delay before the tooltip opens on hover, in milliseconds. */
  tooltipDelay?: number;
}

export function IconButton({
  label,
  icon,
  shortcut,
  tooltipSide = 'top',
  tooltipDelay = 300,
  variant = 'ghost',
  size = 'icon',
  type = 'button',
  className,
  ...props
}: IconButtonProps) {
  return (
    <TooltipProvider delayDuration={tooltipDelay}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type={type}
            variant={variant}
            size={size}
            aria-label={label}
            aria-keyshortcuts={shortcut}
            className={cn(
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              className,
            )}
            {...props}
          >
            <span aria-hidden="true" className="inline-flex">
              {icon}
            </span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side={tooltipSide} sideOffset={4}>
          <span>{label}</span>
          {shortcut ? (
            <kbd className="rounded-sm bg-background/20 px-1 font-mono text-xs">{shortcut}</kbd>
          ) : null}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export default IconButton;
