"use client";

import { ArrowLeft, CheckCircle2, Copy, Loader2, ShieldCheck, Smartphone, Video } from "lucide-react";
import Link from "next/link";
import { type FormEvent, type ReactNode, useMemo, useState, useSyncExternalStore } from "react";

/**
 * Online savings account opening, step by step, backed by core's onboarding API.
 * Demo rules: mobile numbers start with 0, emails end with @example.com, no identity numbers.
 */
type Step = "mobile" | "otp" | "details" | "kyc" | "consent" | "funding" | "done";
type FieldErrors = Record<string, string>;
type Done = { customerId: string; accountNo: string; ifsc: string; vpa: string; initialDepositPaise: number; demoPassword: string };

const STEPS: { key: Step; label: string }[] = [
  { key: "mobile", label: "Mobile" },
  { key: "details", label: "Your details" },
  { key: "kyc", label: "KYC" },
  { key: "consent", label: "Consent" },
  { key: "funding", label: "Add money" },
];
const STORE = "meridian-open-account";

const CITIES = ["Mumbai", "Pune", "Delhi", "Bengaluru", "Chennai", "Hyderabad", "Kolkata", "Ahmedabad", "Jaipur", "Lucknow", "Kochi", "Indore"];
const OCCUPATIONS: [string, string][] = [
  ["salaried_private", "Salaried, private company"], ["salaried_government", "Salaried, government"],
  ["self_employed_professional", "Self-employed professional"], ["self_employed_business", "Business owner"],
  ["student", "Student"], ["homemaker", "Homemaker"], ["retired", "Retired"], ["agriculture", "Agriculture"], ["other", "Other"],
];
const EMPLOYERS: [string, string][] = [
  ["", "Not applicable"], ["mnc", "Multinational company"], ["indian_private", "Indian private company"],
  ["government", "Government"], ["psu", "Public sector undertaking"], ["startup", "Startup"], ["own_business", "Own business"],
];
const INCOMES: [string, string][] = [
  ["<3L", "Below ₹3 lakh"], ["3-5L", "₹3 – 5 lakh"], ["5-10L", "₹5 – 10 lakh"], ["10-25L", "₹10 – 25 lakh"],
  ["25-50L", "₹25 – 50 lakh"], ["50L-1Cr", "₹50 lakh – 1 crore"], ["1Cr+", "Above ₹1 crore"],
];
const CONSENTS: { key: "personalisation" | "marketing" | "analytics" | "partnerSharing"; title: string; text: string }[] = [
  { key: "personalisation", title: "Personalised experience", text: "Use my banking profile to show offers and content that suit me on Meridian's website and apps." },
  { key: "marketing", title: "Offers and updates", text: "Send me offers about Meridian products by email and SMS." },
  { key: "analytics", title: "Improve our services", text: "Use how I use the website and apps, without my identity, to improve them." },
  { key: "partnerSharing", title: "Partner offers", text: "Share my contact details with Meridian's insurance and investment partners." },
];

class ApiError extends Error {
  constructor(message: string, readonly fields: FieldErrors = {}) { super(message); }
}

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/onboarding/applications${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fields: FieldErrors = {};
    for (const f of (data.fields ?? []) as { field: string; message: string }[]) fields[f.field] = f.message;
    throw new ApiError(data.message ?? "Something went wrong. Please try again.", fields);
  }
  return data as T;
}

const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

/** The application in progress lives in sessionStorage, so a reload resumes it, as real banks do. */
type Saved = { appId: string; reference: string; step: Exclude<Step, "done">; mobile: string };
const listeners = new Set<() => void>();
const saved = {
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
  read: () => sessionStorage.getItem(STORE),
  write(v: Saved | null) {
    if (v) sessionStorage.setItem(STORE, JSON.stringify(v)); else sessionStorage.removeItem(STORE);
    listeners.forEach((l) => l());
  },
};

export function OpenAccountFlow() {
  const raw = useSyncExternalStore(saved.subscribe, saved.read, () => null);
  const app = useMemo(() => (raw ? (JSON.parse(raw) as Saved) : null), [raw]);
  const step: Step = app?.step ?? "mobile";
  const appId = app?.appId ?? "";
  const reference = app?.reference ?? "";
  const [mobile, setMobile] = useState(app?.mobile ?? "");
  const setStep = (next: Exclude<Step, "done">) => app && saved.write({ ...app, step: next });
  const [kycResult, setKycResult] = useState<{ method: string; panMasked: string } | null>(null);
  const [amount, setAmount] = useState("10000");
  const [done, setDone] = useState<Done | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});

  async function run(fn: () => Promise<void>) {
    setBusy(true); setError(""); setFields({});
    try {
      await fn();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message); setFields(err.fields);
        if (/expired|start again/i.test(err.message)) restart(false);
      } else setError("The bank could not be reached. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function restart(clearError = true) {
    saved.write(null);
    setKycResult(null);
    if (clearError) setError("");
  }

  const startApp = (e: FormEvent) => { e.preventDefault(); void run(async () => {
    const r = await api<{ applicationId: string; reference: string }>("POST", "", { mobile });
    saved.write({ appId: r.applicationId, reference: r.reference, step: "otp", mobile });
  }); };

  const verifyOtp = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const otp = String(new FormData(e.currentTarget).get("otp") ?? ""); void run(async () => {
    await api("POST", `/${appId}/verify-mobile`, { otp });
    setStep("details");
  }); };

  const saveDetails = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void run(async () => {
    const v = (k: string) => String(f.get(k) ?? "").trim();
    await api("PUT", `/${appId}/details`, {
      fullName: v("fullName"), email: v("email"), dateOfBirth: v("dateOfBirth"), gender: v("gender"),
      maritalStatus: v("maritalStatus") || undefined, occupation: v("occupation"), employerType: v("employerType") || undefined,
      incomeBand: v("incomeBand"), residentialStatus: v("residentialStatus"), city: v("city"),
      addressLine1: v("addressLine1"), pincode: v("pincode"), language: v("language"),
    });
    setStep("kyc");
  }); };

  const doKyc = (method: "video" | "aadhaar_otp_limited") => run(async () => {
    const r = await api<{ kyc: { method: string; panMasked: string } }>("PUT", `/${appId}/kyc`, { method });
    setKycResult(r.kyc);
  });

  const saveConsent = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void run(async () => {
    await api("PUT", `/${appId}/consents`, Object.fromEntries(CONSENTS.map((c) => [c.key, f.get(c.key) === "on"])));
    setStep("funding");
  }); };

  const submit = (e: FormEvent) => { e.preventDefault(); void run(async () => {
    const paise = Math.round(Number(amount || 0) * 100);
    if (paise > 0) await api("PUT", `/${appId}/funding`, { amountPaise: paise });
    const r = await api<Done>("POST", `/${appId}/submit`);
    setDone(r);
    saved.write(null);
  }); };

  if (done) return <Success d={done} />;

  const current = step === "otp" ? 0 : STEPS.findIndex((s) => s.key === step);

  return (
    <div className="rounded-2xl bg-white text-ink shadow-card ring-1 ring-line" id="open-account-form">
      <ol className="flex overflow-x-auto border-b border-line text-sm font-bold no-scrollbar" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s.key} aria-current={i === current ? "step" : undefined}
            className={`flex-1 whitespace-nowrap px-3 py-4 text-center ${i === current ? "border-b-2 border-teal-600 text-navy-900" : i < current ? "text-teal-700" : "text-muted"}`}>
            <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-navy-50 text-xs text-navy-900">{i < current ? "✓" : i + 1}</span>
            {s.label}
          </li>
        ))}
      </ol>

      <div className="p-6 md:p-8">
        {reference && (
          <p className="mb-5 text-sm text-muted">
            Application <span className="font-mono font-bold text-navy-900">{reference}</span>
            <button type="button" onClick={() => restart()} className="ml-3 text-sm font-semibold text-teal-700 underline hover:text-teal-800">Start again</button>
          </p>
        )}
        {error && <p role="alert" className="mb-5 rounded-md bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}

        {step === "mobile" && (
          <form onSubmit={startApp} className="max-w-md space-y-5">
            <StepTitle icon={<Smartphone className="size-5" />} title="Let's start with your mobile number" text="We'll send a one-time password to verify it." />
            <Field label="Mobile number" hint="Demo numbers start with 0, e.g. 0987654321" error={fields.mobile}>
              <input name="mobile" inputMode="numeric" autoComplete="off" maxLength={10} required value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} className={input} placeholder="0XXXXXXXXX" />
            </Field>
            <Primary busy={busy}>Send OTP</Primary>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={verifyOtp} className="max-w-md space-y-5">
            <StepTitle icon={<ShieldCheck className="size-5" />} title="Enter the OTP" text={`Sent to ${(app?.mobile ?? mobile).replace(/^(\d{2})\d{4}/, "$1••••")}. Demo OTP: 123456`} />
            <Field label="One-time password" error={fields.otp}>
              <input name="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required className={`${input} font-mono tracking-[0.4em]`} />
            </Field>
            <div className="flex gap-3">
              <Secondary onClick={() => restart()}><ArrowLeft className="size-4" /> Change number</Secondary>
              <Primary busy={busy}>Verify</Primary>
            </div>
          </form>
        )}

        {step === "details" && (
          <form onSubmit={saveDetails} className="space-y-6" noValidate>
            <StepTitle title="Tell us about yourself" text="Use made-up details: this is a demo bank." />
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Full name" error={fields.fullName}><input name="fullName" autoComplete="off" required className={input} /></Field>
              <Field label="Email" hint="Must end with @example.com" error={fields.email}><input name="email" type="email" autoComplete="off" required className={input} placeholder="name@example.com" /></Field>
              <Field label="Date of birth" error={fields.dateOfBirth}><input name="dateOfBirth" type="date" required className={input} /></Field>
              <Field label="Gender" error={fields.gender}><Select name="gender" options={[["female", "Female"], ["male", "Male"], ["other", "Other"], ["undisclosed", "Prefer not to say"]]} /></Field>
              <Field label="Marital status" error={fields.maritalStatus}><Select name="maritalStatus" options={[["", "Prefer not to say"], ["single", "Single"], ["married", "Married"], ["widowed", "Widowed"], ["divorced", "Divorced"]]} /></Field>
              <Field label="Residential status" error={fields.residentialStatus}><Select name="residentialStatus" options={[["resident", "Resident Indian"], ["nri", "Non-resident Indian"], ["pio_oci", "PIO / OCI card holder"]]} /></Field>
              <Field label="Occupation" error={fields.occupation}><Select name="occupation" options={OCCUPATIONS} /></Field>
              <Field label="Employer type" error={fields.employerType}><Select name="employerType" options={EMPLOYERS} /></Field>
              <Field label="Annual income" error={fields.incomeBand}><Select name="incomeBand" options={INCOMES} /></Field>
              <Field label="Preferred language" error={fields.language}><Select name="language" options={[["en", "English"], ["hi", "हिंदी (Hindi)"]]} /></Field>
              <Field label="Address" error={fields.addressLine1}><input name="addressLine1" autoComplete="off" required className={input} placeholder="House, street, area" /></Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="City" error={fields.city}><Select name="city" options={CITIES.map((c) => [c, c])} /></Field>
                <Field label="Pincode" error={fields.pincode}><input name="pincode" inputMode="numeric" maxLength={6} required className={input} /></Field>
              </div>
            </div>
            <Primary busy={busy}>Continue</Primary>
          </form>
        )}

        {step === "kyc" && (
          <div className="space-y-6">
            <StepTitle title="Verify your identity" text="Choose how to complete KYC. In this demo nothing is asked for: the result is made up." />
            {!kycResult ? (
              <div className="grid gap-4 md:grid-cols-2">
                <KycOption busy={busy} onClick={() => doKyc("video")} icon={<Video className="size-6" />} title="Video KYC" text="A short video call with an officer. Full account with no limits." />
                <KycOption busy={busy} onClick={() => doKyc("aadhaar_otp_limited")} icon={<Smartphone className="size-6" />} title="Aadhaar OTP" text="Instant, with limits: balance up to ₹1 lakh, full KYC within a year." />
              </div>
            ) : (
              <div className="rounded-xl bg-teal-50 p-5 text-ink ring-1 ring-teal-100">
                <p className="flex items-center gap-2 font-bold text-teal-800"><CheckCircle2 className="size-5" /> KYC verified (demo)</p>
                <p className="mt-2 text-sm text-ink">Method: {kycResult.method === "video" ? "Video KYC" : "Aadhaar OTP"} · PAN on record: <span className="font-mono">{kycResult.panMasked}</span></p>
                <button type="button" onClick={() => setStep("consent")} className={`${primary} mt-5`}>Continue</button>
              </div>
            )}
          </div>
        )}

        {step === "consent" && (
          <form onSubmit={saveConsent} className="space-y-6">
            <StepTitle title="Your choices" text="Under the Digital Personal Data Protection Act, 2023, you decide how your data is used. You can change these any time in net banking." />
            <div className="space-y-3">
              {CONSENTS.map((c) => (
                <label key={c.key} className="flex cursor-pointer items-start gap-4 rounded-xl p-4 text-ink ring-1 ring-line hover:bg-navy-50 hover:text-ink">
                  <input type="checkbox" name={c.key} className="mt-1 size-5 accent-teal-600" />
                  <span>
                    <span className="block font-bold text-navy-900">{c.title}</span>
                    <span className="block text-sm text-muted">{c.text}</span>
                  </span>
                </label>
              ))}
            </div>
            <Primary busy={busy}>Save choices</Primary>
          </form>
        )}

        {step === "funding" && (
          <form onSubmit={submit} className="max-w-md space-y-6">
            <StepTitle title="Add money to your account" text="Optional. Demo money only, up to ₹5 lakh." />
            <Field label="Amount (₹)" error={fields.amountPaise}>
              <input name="amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className={input} />
            </Field>
            <div className="flex flex-wrap gap-2">
              {["0", "10000", "50000", "100000"].map((v) => (
                <button key={v} type="button" onClick={() => setAmount(v)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ring-1 ${amount === v ? "bg-navy-900 text-white ring-navy-900 hover:text-white" : "bg-white text-navy-800 ring-line hover:ring-navy-700 hover:text-navy-800"}`}>
                  {v === "0" ? "Skip" : rupees(Number(v) * 100)}
                </button>
              ))}
            </div>
            <Primary busy={busy}>Open my account</Primary>
          </form>
        )}
      </div>
    </div>
  );
}

function Success({ d }: { d: Done }) {
  const rows: [string, string][] = [
    ["Customer ID", d.customerId], ["Account number", d.accountNo], ["IFSC", d.ifsc], ["UPI ID", d.vpa],
    ["Opening balance", rupees(d.initialDepositPaise)], ["Password", `${d.demoPassword} (demo)`],
  ];
  return (
    <div className="rounded-2xl bg-white p-8 text-ink shadow-card ring-1 ring-line" id="open-account-success">
      <CheckCircle2 className="size-14 text-teal-600" aria-hidden="true" />
      <h2 className="mt-4 text-2xl font-extrabold text-navy-900">Your account is open</h2>
      <p className="mt-2 text-muted">Welcome to Meridian. Save your customer ID: you need it to log in.</p>
      <dl className="mt-6 divide-y divide-line rounded-xl ring-1 ring-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-5 py-3">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="flex items-center gap-2 font-mono font-bold text-navy-900">
              {v}
              {k === "Customer ID" && (
                <button type="button" aria-label="Copy customer ID" onClick={() => navigator.clipboard?.writeText(v)} className="text-teal-700 hover:text-teal-800">
                  <Copy className="size-4" />
                </button>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-muted">Log in to net banking with your customer ID, the password above and the OTP 123456. Net banking opens in the next phase.</p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-md bg-navy-900 px-6 font-bold text-white hover:bg-navy-800 hover:text-white">Back to home</Link>
    </div>
  );
}

const input = "mt-1.5 h-11 w-full rounded-md bg-white px-3 text-ink ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-teal-600";
const primary = "inline-flex h-11 items-center justify-center gap-2 rounded-md bg-teal-600 px-6 font-bold text-white hover:bg-teal-700 hover:text-white disabled:opacity-50";

function Primary({ busy, children }: { busy: boolean; children: ReactNode }) {
  return <button type="submit" disabled={busy} className={primary}>{busy && <Loader2 className="size-4 animate-spin" />}{children}</button>;
}
function Secondary({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return <button type="button" onClick={onClick} className="inline-flex h-11 items-center gap-2 rounded-md px-5 font-bold text-navy-800 ring-1 ring-line hover:bg-navy-50 hover:text-navy-800">{children}</button>;
}
function StepTitle({ icon, title, text }: { icon?: ReactNode; title: string; text: string }) {
  return (
    <div>
      <h2 className="flex items-center gap-2 text-xl font-extrabold text-navy-900">{icon}{title}</h2>
      <p className="mt-1 text-sm text-muted">{text}</p>
    </div>
  );
}
function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block text-ink">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs font-semibold text-rose-700">{error}</span> : hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
function Select({ name, options }: { name: string; options: [string, string][] }) {
  return (
    <select name={name} className={input} defaultValue={options[0]?.[0]}>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}
function KycOption({ busy, onClick, icon, title, text }: { busy: boolean; onClick: () => void; icon: ReactNode; title: string; text: string }) {
  return (
    <button type="button" disabled={busy} onClick={onClick}
      className="rounded-xl p-5 text-left text-ink ring-1 ring-line transition hover:bg-navy-50 hover:text-ink hover:ring-teal-500 disabled:opacity-50">
      <span className="grid size-11 place-items-center rounded-full bg-teal-50 text-teal-700">{icon}</span>
      <span className="mt-3 block font-bold text-navy-900">{title}</span>
      <span className="mt-1 block text-sm text-muted">{text}</span>
    </button>
  );
}
