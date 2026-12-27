"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, CircleCheck, Phone, Send } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { telHref } from "@/lib/format";

/** `label` is shown on the page; `sheet` is the English name written to the inquiries sheet. */
export type InquiryBranch = { id: string; label: string; sheet: string; phone?: string };
export type InquiryProduct = { id: string; label: string; sheet: string };

type Labels = Omit<Dictionary["inquiry"], "successText"> & { successText: string };
type Status = "idle" | "sending" | "sent" | "error";
type Errors = Partial<Record<"branch" | "name" | "phone", string>>;

const NEPALI_DIGITS = "०१२३४५६७८९";

export function InquiryForm({
  branches,
  products,
  labels,
  endpoint,
  locale,
}: {
  branches: InquiryBranch[];
  products: InquiryProduct[];
  labels: Labels;
  endpoint?: string;
  locale: string;
}) {
  const params = useSearchParams();
  // When the form appeared, on the same clock as event.timeStamp.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = performance.now();
  }, []);
  const [branchId, setBranchId] = useState(() => {
    const id = params.get("branch") ?? "";
    return branches.some((b) => b.id === id) ? id : "";
  });
  const [productId, setProductId] = useState(() => {
    const id = params.get("product") ?? "";
    return products.some((p) => p.id === id) ? id : "";
  });
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});

  const branch = branches.find((b) => b.id === branchId);
  const product = products.find((p) => p.id === productId);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    // Accept Nepali digits too, then keep only what a phone number needs.
    const phone = String(form.get("phone") ?? "")
      .replace(/[०-९]/g, (d) => String(NEPALI_DIGITS.indexOf(d)))
      .trim();

    const next: Errors = {};
    if (!branch) next.branch = labels.required;
    if (!name) next.name = labels.required;
    const digits = phone.replace(/\D/g, "");
    if (!phone) next.phone = labels.required;
    else if (digits.length < 7 || digits.length > 15 || /[^\d\s+()-]/.test(phone)) next.phone = labels.phoneInvalid;
    setErrors(next);
    if (Object.keys(next).length || !branch || !endpoint) return;

    // Bots fill the hidden field or submit instantly: pretend it worked and send nothing.
    if (form.get("website") || e.timeStamp - startedAt.current < 3000) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    const body = new URLSearchParams({
      branch: branch.sheet,
      product: product?.sheet ?? "",
      name,
      phone,
      place: String(form.get("place") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
      lang: locale,
    });
    try {
      // Google Apps Script doesn't send CORS headers we can read, so the reply is opaque.
      // A network error still throws, which is the failure that matters here.
      await fetch(endpoint, { method: "POST", mode: "no-cors", body });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="neu rounded-3xl p-8 text-center" role="status">
        <CircleCheck className="mx-auto size-14 text-stock-in" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-bold text-brand-900">{labels.successTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-lg text-ink">
          {labels.successText.replace("{branch}", branch?.label ?? "")}
        </p>
        <button
          type="button"
          onClick={(e) => {
            startedAt.current = e.timeStamp;
            setStatus("idle");
          }}
          className="neu-btn mt-6 rounded-xl px-5 py-2.5 font-semibold text-brand-700"
        >
          {labels.sendAnother}
        </button>
      </div>
    );
  }

  const input = "neu-inset w-full rounded-xl px-4 py-3 text-base placeholder:text-muted";
  const select = "neu-inset w-full appearance-none rounded-xl px-4 py-3 pr-10 font-medium text-ink";

  return (
    <form onSubmit={submit} noValidate className="neu space-y-5 rounded-3xl p-6 md:p-8">
      {!endpoint && (
        <p className="neu-inset-sm rounded-2xl bg-harvest-50 p-4 font-semibold text-harvest-700">{labels.notReady}</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={labels.branch} error={errors.branch}>
          <span className="relative block">
            <select
              name="branch"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              aria-invalid={!!errors.branch}
              className={select}
            >
              <option value="">{labels.chooseBranch}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-700" aria-hidden="true" />
          </span>
        </Field>

        <Field label={labels.product}>
          <span className="relative block">
            <select name="product" value={productId} onChange={(e) => setProductId(e.target.value)} className={select}>
              <option value="">{labels.generalQuestion}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-700" aria-hidden="true" />
          </span>
        </Field>

        <Field label={labels.name} error={errors.name}>
          <input name="name" autoComplete="name" maxLength={100} aria-invalid={!!errors.name} className={input} />
        </Field>

        <Field label={labels.phone} hint={labels.phoneHint} error={errors.phone}>
          <input
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            aria-invalid={!!errors.phone}
            className={input}
          />
        </Field>

        <Field label={labels.place} optional={labels.optional} className="sm:col-span-2">
          <input name="place" autoComplete="address-level2" maxLength={100} className={input} />
        </Field>

        <Field label={labels.message} optional={labels.optional} className="sm:col-span-2">
          <textarea name="message" rows={4} maxLength={1000} placeholder={labels.messagePlaceholder} className={input} />
        </Field>
      </div>

      {/* Hidden from people; bots that fill every field reveal themselves. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {status === "error" && (
        <p role="alert" className="neu-inset-sm rounded-2xl p-4 font-semibold text-stock-out">
          {labels.error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">{labels.privacy}</p>
        <button
          type="submit"
          disabled={!endpoint || status === "sending"}
          className="neu-accent inline-flex items-center gap-2 rounded-xl px-6 py-3 text-lg font-bold disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="size-5" aria-hidden="true" />
          {status === "sending" ? labels.sending : labels.send}
        </button>
      </div>

      {branch?.phone && (
        <p className="text-center text-muted sm:text-right">
          {labels.callInstead}{" "}
          <a href={telHref(branch.phone)} className="inline-flex items-center gap-1 font-semibold text-brand-700 underline">
            <Phone className="size-4" aria-hidden="true" />
            {branch.phone}
          </a>
        </p>
      )}
    </form>
  );
}

function Field({
  label,
  hint,
  optional,
  error,
  className,
  children,
}: {
  label: string;
  hint?: string;
  optional?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="mb-1.5 block pl-1 text-sm font-semibold text-muted">
        {label}
        {optional && <span className="font-normal"> ({optional})</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block pl-1 text-sm font-semibold text-stock-out">{error}</span>
      ) : (
        hint && <span className="mt-1 block pl-1 text-xs text-muted">{hint}</span>
      )}
    </label>
  );
}
