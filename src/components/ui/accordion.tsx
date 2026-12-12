import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDownIcon, ChevronUpIcon, MinusIcon, PlusIcon } from 'lucide-react';

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn('flex w-full flex-col', className)}
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn('not-last:border-b', className)}
      {...props}
    />
  );
}

const accordionTriggerVariants = cva(
  'group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring aria-disabled:pointer-events-none aria-disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground',
  {
    variants: {
      size: {
        default: '',
        lg: 'min-h-16 items-center gap-4 py-4 text-lg font-medium **:data-[slot=accordion-trigger-icon]:size-5',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

function AccordionTrigger({
  className,
  children,
  size = 'default',
  indicator = 'chevron',
  ...props
}: AccordionPrimitive.Trigger.Props &
  VariantProps<typeof accordionTriggerVariants> & {
    /** `chevron` (default) or `plus`, which shows a plus closed and a minus open. */
    indicator?: 'chevron' | 'plus';
  }) {
  const ClosedIcon = indicator === 'plus' ? PlusIcon : ChevronDownIcon;
  const OpenIcon = indicator === 'plus' ? MinusIcon : ChevronUpIcon;

  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(accordionTriggerVariants({ size }), className)}
        {...props}
      >
        {children}
        <ClosedIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
        />
        <OpenIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

const accordionPanelVariants = cva(
  'overflow-hidden text-sm data-open:animate-accordion-down data-closed:animate-accordion-up',
  {
    variants: {
      size: {
        default: '',
        lg: 'text-base text-muted-foreground motion-reduce:animate-none',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

const accordionContentVariants = cva(
  'h-(--accordion-panel-height) pt-0 pb-2.5 data-ending-style:h-0 data-starting-style:h-0 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4',
  {
    variants: {
      size: {
        default: '',
        lg: 'max-w-[60ch] pb-5.5',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

function AccordionContent({
  className,
  children,
  size = 'default',
  ...props
}: AccordionPrimitive.Panel.Props & VariantProps<typeof accordionPanelVariants>) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={cn(accordionPanelVariants({ size }))}
      {...props}
    >
      <div className={cn(accordionContentVariants({ size }), className)}>{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
