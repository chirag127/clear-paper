// Demo switch for the settings template: makes every simulated save fail,
// so each section can show its error state.
import { FlaskConical } from 'lucide-react';
import { useId } from 'react';
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import { setFailSaves, useFailSaves } from './settings-demo';

export function DemoControls() {
  const fail = useFailSaves();
  const id = useId();
  const descId = `${id}-desc`;

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <Field orientation="horizontal" className="items-start justify-between gap-4">
        <FlaskConical aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-info" />
        <FieldContent>
          <FieldLabel htmlFor={id} className="font-semibold">
            Demo: make every save fail
          </FieldLabel>
          <FieldDescription id={descId} className="text-foreground">
            This page is a demo and nothing you type leaves your browser. Turn this on to see each section's
            error message, then turn it off to see the success messages.
          </FieldDescription>
        </FieldContent>
        <Switch
          id={id}
          checked={fail}
          onCheckedChange={setFailSaves}
          aria-describedby={descId}
          className="mt-0.5"
        />
      </Field>
    </div>
  );
}

export default DemoControls;
