"use client";

import { useEffect, useState } from "react";

const YOUTUBE_URL = "https://youtube.com/@innovativeflows";

const GOAL_OPTIONS = [
  "Automate something in my business",
  "Set up or fix my CRM",
  "Get an audit of my operations or systems",
  "Not sure yet, I need advice first",
];

const BUDGET_OPTIONS = [
  "Under $500",
  "$500 to $2,000",
  "$2,000 to $5,000",
  "$5,000 or more",
];

const TIMELINE_OPTIONS = [
  "ASAP it's urgent",
  "Within a month",
  "Flexible, no rush",
];

const TOTAL_STEPS = 5;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

function postToParent(type, payload) {
  if (typeof window !== "undefined" && window.parent !== window) {
    window.parent.postMessage({ source: "lead-form", type, payload }, "*");
  }
}

function Progress({ step }) {
  const pct = ((step + 1) / TOTAL_STEPS) * 100;
  return (
    <div className="h-1.5 w-full bg-neutral-200 rounded-full overflow-hidden">
      <div
        className="h-full bg-neutral-900 transition-all duration-300 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function OptionList({ options, value, onSelect }) {
  return (
    <div className="flex flex-col gap-3 mt-8">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onSelect(option)}
          className={`text-left px-5 py-4 rounded-xl border transition-colors ${
            value === option
              ? "border-neutral-900 bg-neutral-900 text-white"
              : "border-neutral-300 hover:border-neutral-500"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Field({ label, required, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-neutral-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
      {error && <span className="text-sm text-red-500 mt-1 block">{error}</span>}
    </label>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-lg border border-neutral-300 px-4 py-2.5 outline-none focus:border-neutral-900 transition-colors";

export default function LeadForm() {
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState("form"); // form | disqualified | submitting | success | error
  const [errors, setErrors] = useState({});
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    business: "",
    website: "",
    goal: "",
    budget: "",
    timeline: "",
    description: "",
  });

  useEffect(() => {
    if (status === "disqualified") {
      postToParent("redirect", { url: YOUTUBE_URL });
    }
  }, [status]);

  useEffect(() => {
    if (status === "success") {
      const timer = setTimeout(() => postToParent("close"), 1500);
      return () => clearTimeout(timer);
    }
  }, [status]);

  function update(field, value) {
    setData((d) => ({ ...d, [field]: value }));
  }

  function validateBasicInfo() {
    const e = {};
    if (!data.firstName.trim()) e.firstName = "First name is required";
    if (!data.lastName.trim()) e.lastName = "Last name is required";
    if (!data.email.trim()) e.email = "Email is required";
    else if (!EMAIL_REGEX.test(data.email.trim())) e.email = "Enter a valid email";
    if (!data.phone.trim()) e.phone = "Phone number is required";
    else if (!PHONE_REGEX.test(data.phone.trim())) e.phone = "Enter a valid phone number";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function goNext() {
    if (step === 0 && !validateBasicInfo()) return;
    if (step === 1 && !data.goal) return;
    if (step === 2 && !data.budget) return;
    if (step === 3 && !data.timeline) return;

    if (step === 2 && data.budget === "Under $500") {
      setStatus("disqualified");
      return;
    }

    setErrors({});
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }

  function goBack() {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  }

  async function submit() {
    if (!data.description.trim()) {
      setErrors({ description: "Please tell us what your business does" });
      return;
    }
    setStatus("submitting");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Submission failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "disqualified") {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-10">
        <h2 className="text-2xl font-semibold">Thanks for your interest!</h2>
        <p className="text-neutral-600 max-w-sm">
          Right now we focus on projects with a bit more scope. In the
          meantime, check out our YouTube channel for free tips and
          tutorials.
        </p>
        <a
          href={YOUTUBE_URL}
          target="_top"
          className="mt-2 px-5 py-2.5 rounded-lg bg-neutral-900 text-white"
        >
          Visit our YouTube channel
        </a>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center text-center gap-3 py-14">
        <h2 className="text-2xl font-semibold">You&apos;re all set!</h2>
        <p className="text-neutral-600">
          Thanks, we received your info and will be in touch shortly.
        </p>
      </div>
    );
  }

  return (
    <div>
      <Progress step={step} />

      <div className="mt-8">
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold mb-2">
              Let&apos;s start with the basics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="First name" required error={errors.firstName}>
                <input
                  className={inputClass}
                  value={data.firstName}
                  onChange={(e) => update("firstName", e.target.value)}
                />
              </Field>
              <Field label="Last name" required error={errors.lastName}>
                <input
                  className={inputClass}
                  value={data.lastName}
                  onChange={(e) => update("lastName", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Email address" required error={errors.email}>
              <input
                type="email"
                className={inputClass}
                value={data.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </Field>
            <Field label="Phone number" required error={errors.phone}>
              <input
                type="tel"
                className={inputClass}
                value={data.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </Field>
            <Field label="Business name">
              <input
                className={inputClass}
                value={data.business}
                onChange={(e) => update("business", e.target.value)}
              />
            </Field>
            <Field label="Website">
              <input
                className={inputClass}
                value={data.website}
                onChange={(e) => update("website", e.target.value)}
              />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="text-2xl font-semibold">
              What are you looking to get done?
            </h2>
            <OptionList
              options={GOAL_OPTIONS}
              value={data.goal}
              onSelect={(v) => update("goal", v)}
            />
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-semibold">
              What&apos;s your budget for this project?
            </h2>
            <OptionList
              options={BUDGET_OPTIONS}
              value={data.budget}
              onSelect={(v) => update("budget", v)}
            />
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-2xl font-semibold">
              When do you need this done?
            </h2>
            <OptionList
              options={TIMELINE_OPTIONS}
              value={data.timeline}
              onSelect={(v) => update("timeline", v)}
            />
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-2xl font-semibold">
              What does your business do?
            </h2>
            <textarea
              rows={5}
              className={`${inputClass} mt-6`}
              value={data.description}
              onChange={(e) => update("description", e.target.value)}
            />
            {errors.description && (
              <span className="text-sm text-red-500 mt-1 block">
                {errors.description}
              </span>
            )}
            {status === "error" && (
              <p className="text-sm text-red-500 mt-2">
                Something went wrong submitting your info. Please try again.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between mt-10">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0}
          className="px-4 py-2 text-neutral-600 disabled:opacity-0"
        >
          Back
        </button>
        {step < TOTAL_STEPS - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="px-6 py-2.5 rounded-lg bg-neutral-900 text-white"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={status === "submitting"}
            className="px-6 py-2.5 rounded-lg bg-neutral-900 text-white disabled:opacity-60"
          >
            {status === "submitting" ? "Submitting..." : "Submit"}
          </button>
        )}
      </div>
    </div>
  );
}
