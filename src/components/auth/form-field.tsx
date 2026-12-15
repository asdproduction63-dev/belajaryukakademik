"use client";

import { CircleAlert, CircleCheck, Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type FieldProps = Omit<React.ComponentProps<"input">, "id" | "children"> & {
  label: string;
  error?: string;
  hint?: string;
  /** Shown in green when the value passes its check (and there is no error). */
  success?: string;
  /** Marks the input red without a message of its own (the form shows one). */
  invalid?: boolean;
  /** Extra live feedback under the input, such as a password checklist. */
  feedback?: React.ReactNode;
};

/** Labelled input; its hint, feedback and error are tied to it for screen readers. */
export function FormField({
  label,
  error,
  hint,
  success,
  invalid,
  feedback,
  className,
  ...props
}: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const feedbackId = `${id}-feedback`;
  const showSuccess = success && !error && !invalid;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        aria-invalid={error || invalid ? true : undefined}
        aria-describedby={
          [hint && !error && !showSuccess && hintId, feedback && feedbackId, (error || showSuccess) && errorId]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className={cn("h-11 px-3", showSuccess && "border-success/70", className)}
        {...props}
      />
      {hint && !error && !feedback && !showSuccess && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {feedback && <div id={feedbackId}>{feedback}</div>}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-destructive">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
      {showSuccess && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-success">
          <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
          {success}
        </p>
      )}
    </div>
  );
}

/** Password input with a show/hide toggle. */
export function PasswordField(props: Omit<FieldProps, "type">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <FormField
        {...props}
        type={visible ? "text" : "password"}
        className={cn("pr-12", props.className)}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        aria-pressed={visible}
        className="absolute top-[1.625rem] right-0 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Icon aria-hidden className="size-4" />
      </button>
    </div>
  );
}

/**
 * Each password rule, ticked off live as the user types: green with a check
 * once met, muted until then. Announced politely, not on every keystroke.
 */
export function PasswordChecklist({
  rules,
  value,
}: {
  rules: readonly { label: string; test: (value: string) => boolean }[];
  value: string;
}) {
  const met = rules.filter((rule) => rule.test(value)).length;
  const done = met === rules.length;
  const percent = (met / rules.length) * 100;
  // Red while little is met, turmeric halfway, green once every rule passes.
  const tone = done ? "bg-success" : met / rules.length >= 0.5 ? "bg-kunyit" : value ? "bg-destructive" : "bg-input";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2.5">
        <div
          role="progressbar"
          aria-label="Syarat kata sandi terpenuhi"
          aria-valuemin={0}
          aria-valuemax={rules.length}
          aria-valuenow={met}
          aria-valuetext={`${met} dari ${rules.length} syarat`}
          className="h-2 flex-1 overflow-hidden rounded-full border border-foreground/15 bg-muted"
        >
          <div
            className={cn("h-full rounded-full transition-[width,background-color] duration-300 ease-out", tone)}
            style={{ width: `${percent}%` }}
          />
        </div>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1 text-xs font-semibold tabular-nums",
            done ? "text-success" : "text-muted-foreground",
          )}
        >
          {done ? (
            <>
              <CircleCheck aria-hidden className="size-3.5" />
              Sudah sesuai
            </>
          ) : (
            `${met} dari ${rules.length} syarat`
          )}
        </span>
      </div>
      <ul className="flex flex-col gap-1 text-xs">
        {rules.map((rule) => {
          const ok = rule.test(value);
          const Icon = ok ? CircleCheck : CircleAlert;
          return (
            <li
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 transition-colors",
                ok ? "text-success" : value ? "text-destructive" : "text-muted-foreground",
              )}
            >
              <Icon aria-hidden className="size-3.5 shrink-0" />
              <span>
                {rule.label}
                <span className="sr-only">{ok ? ": terpenuhi" : ": belum"}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="sr-only">
        {value ? (done ? "Kata sandi sudah sesuai" : `${met} dari ${rules.length} syarat kata sandi terpenuhi`) : ""}
      </p>
    </div>
  );
}
