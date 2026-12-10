// Plan cards with a monthly and yearly billing switch, plus the Enterprise card.
// Hydrated with client:load because the switch sits above the fold.
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { ContactSalesDialog } from './ContactSalesDialog';
import { type Billing, enterprise, formatUsd, type Plan, plans, yearlySaving } from './pricing-data';

function billingNote(plan: Plan, billing: Billing): string {
  if (plan.monthly === 0) return 'Free forever. No card needed.';
  if (billing === 'monthly') return 'Billed monthly. Cancel at any time.';
  return `Billed ${formatUsd(plan.yearly * 12)} per editor each year.`;
}

function FeatureList({ features, className }: { features: string[]; className?: string }) {
  return (
    <ul className={cn('grid gap-2 text-base', className)}>
      {features.map((feature) => (
        <li key={feature} className="flex gap-2">
          <CheckIcon aria-hidden="true" className="mt-1 size-4 shrink-0 text-success" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}

export function PricingPlans() {
  const [billing, setBilling] = useState<Billing>('monthly');
  const [announcement, setAnnouncement] = useState('');

  const onBillingChange = (value: string) => {
    // Radix sends an empty value when the pressed item is clicked again. Keep the current choice.
    if (value !== 'monthly' && value !== 'yearly') return;
    setBilling(value);
    setAnnouncement(
      value === 'yearly' ? `Showing yearly prices. You save ${yearlySaving}%.` : 'Showing monthly prices.',
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <span id="billing-period-label" className="text-base font-medium">
          Billing period
        </span>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={billing}
          onValueChange={onBillingChange}
          aria-labelledby="billing-period-label"
        >
          {(['monthly', 'yearly'] as const).map((period) => (
            <ToggleGroupItem
              key={period}
              value={period}
              size="lg"
              className="gap-1.5 px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary data-[state=on]:hover:text-primary-foreground"
            >
              {billing === period ? <CheckIcon aria-hidden="true" /> : null}
              {period === 'monthly' ? 'Monthly' : 'Yearly'}
              {period === 'yearly' ? (
                <Badge variant="secondary" className="ms-1">
                  Save {yearlySaving}%
                </Badge>
              ) : null}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <ul className="mt-6 grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const price = billing === 'yearly' ? plan.yearly : plan.monthly;
          const headingId = `plan-${plan.id}-name`;
          return (
            <li key={plan.id} className="flex">
              <Card
                aria-labelledby={headingId}
                className={cn('flex-1 bg-card', plan.featured ? 'ring-2 ring-primary' : null)}
              >
                <CardHeader>
                  <CardTitle>
                    <h3 id={headingId} className="text-xl font-semibold">
                      {plan.name}
                    </h3>
                  </CardTitle>
                  <CardDescription className="text-base">{plan.summary}</CardDescription>
                  {plan.featured ? (
                    <CardAction>
                      <Badge>Most popular</Badge>
                    </CardAction>
                  ) : null}
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-6">
                  <div>
                    <p className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-4xl font-semibold tracking-tight text-foreground">
                        {formatUsd(price)}
                      </span>
                      <span className="text-base text-muted-foreground">{plan.unit}</span>
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">{billingNote(plan, billing)}</p>
                  </div>
                  <FeatureList features={plan.features} />
                </CardContent>
                <CardFooter>
                  <Button
                    asChild
                    size="lg"
                    variant={plan.featured ? 'default' : 'outline'}
                    className={cn(
                      'w-full hover:no-underline',
                      plan.featured
                        ? 'text-primary-foreground hover:text-primary-foreground focus-visible:text-primary-foreground'
                        : 'border-input text-foreground hover:text-foreground focus-visible:text-foreground',
                    )}
                  >
                    <a href={plan.cta.href}>{plan.cta.label}</a>
                  </Button>
                </CardFooter>
              </Card>
            </li>
          );
        })}
      </ul>

      <Card aria-labelledby="plan-enterprise-name" className="mt-6 bg-card">
        <CardContent className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <h3 id="plan-enterprise-name" className="text-xl font-semibold">
              {enterprise.name}
            </h3>
            <p className="mt-1 max-w-prose text-base text-muted-foreground">{enterprise.summary}</p>
            <FeatureList features={enterprise.features} className="mt-4 sm:grid-cols-2" />
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end md:text-end">
            <p className="text-2xl font-semibold">Custom pricing</p>
            <p className="text-sm text-muted-foreground">Yearly contract, paid by invoice.</p>
            <ContactSalesDialog triggerLabel="Contact sales" topic="the Enterprise plan" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PricingPlans;
