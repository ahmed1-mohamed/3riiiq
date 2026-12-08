"use client";
import { useId } from "react";

type Common = { label: string; error?: string; hint?: string };

function Wrap({ id, label, error, hint, children }: Common & { id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error ? <p id={`${id}e`} role="alert" className="mt-1.5 text-sm text-clay">{error}</p>
        : hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Field({ label, error, hint, ...props }: Common & React.ComponentProps<"input">) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}e` : undefined} className="field" {...props} />
    </Wrap>
  );
}

export function SelectField({ label, error, hint, children, ...props }: Common & React.ComponentProps<"select">) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <select id={id} aria-invalid={!!error} aria-describedby={error ? `${id}e` : undefined} className="field" {...props}>{children}</select>
    </Wrap>
  );
}

export function TextField({ label, error, hint, ...props }: Common & React.ComponentProps<"textarea">) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <textarea id={id} className="field" {...props} />
    </Wrap>
  );
}
