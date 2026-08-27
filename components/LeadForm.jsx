"use client";

import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Building2,
  Globe,
  ShieldCheck,
  Star,
  ArrowRight,
  Lock,
  PlayCircle,
} from "lucide-react";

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

const STEPS = [
  { label: "Basics", heading: "Let's start with the basics" },
  { label: "Goal", heading: "What are you looking to get done?" },
  { label: "Budget", heading: "What's your budget for this project?" },
  { label: "Timeline", heading: "When do you need this done?" },
  { label: "Details", heading: "What does your business do?" },
];

const TOTAL_STEPS = STEPS.length;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

function postToParent(type, payload) {
  if (typeof window !== "undefined" && window.parent !== window) {
    window.parent.postMessage({ source: "lead-form", type, payload }, "*");
  }
}

function SegmentedProgress({ step }) {
  return (
    <div className="flex gap-1.5">
      {STEPS.map((_, i) => (
        <div key={i} className="h-1.5 flex-1 rounded-full bg-neutral-200 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500 ease-out ${
              i <= step ? "w-full" : "w-0"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

function QualificationCard({ step }) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
      <p className="text-sm font-medium text-white/80 mb-4">Your qualification progress</p>
      <div className="flex justify-between gap-1">
        {STEPS.map((s, i) => {
          const completed = i < step;
          const current = i === step;
          return (
            <div key={s.label} className="flex flex-col items-center flex-1 min-w-0">
              <Star
                size={24}
                className={`shrink-0 transition-all duration-500 ease-out ${
                  completed
                    ? "fill-emerald-400 text-emerald-400 scale-110"
                    : current
                    ? "text-indigo-400 scale-105"
                    : "text-white/25"
                }`}
              />
            </div>
          );
        })}
      </div>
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
          className={`text-left px-5 py-4 rounded-xl border-2 transition-colors ${
            value === option
              ? "border-indigo-600 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200"
              : "border-neutral-200 hover:border-indigo-400 text-neutral-800"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Field({ label, required, optional, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-neutral-900">
        {label}
        {required && <span className="text-red-500"> *</span>}
        {optional && <span className="text-neutral-400 font-normal"> (optional)</span>}
      </span>
      {children}
      {error && <span className="text-sm text-red-500 mt-1 block">{error}</span>}
    </label>
  );
}

const inputWrapClass = "relative mt-1.5";
const inputIconClass = "absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400";
const inputClass =
  "w-full rounded-lg border border-neutral-300 pl-10 pr-4 py-2 outline-none text-neutral-900 placeholder:text-neutral-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-colors";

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

  const qualificationStep =
    status === "disqualified" ? 2 : status === "success" ? TOTAL_STEPS : step;

  return (
    <div className="flex flex-col sm:flex-row h-full w-full overflow-y-auto sm:overflow-visible">
      <div className="flex sm:w-[320px] shrink-0 flex-col justify-between bg-[radial-gradient(ellipse_at_top_right,_#1e1b4b,_#020617)] px-6 py-6 sm:px-9 sm:py-10 relative overflow-hidden">
        <div className="absolute -top-10 right-0 w-48 h-48 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative">
          <h1 className="text-xl sm:text-[26px] font-bold text-white leading-snug">
            Let&apos;s see if we&apos;re
            <br className="hidden sm:block" />{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              a great fit.
            </span>
          </h1>
          <p className="hidden sm:block text-white/60 mt-3 text-sm leading-relaxed">
            Answer a few quick questions so we can understand your needs and see how we can help.
          </p>

          <div className="mt-4 sm:mt-7 hidden sm:block">
            <QualificationCard step={qualificationStep} />
          </div>
        </div>

        <div className="relative hidden sm:flex items-center gap-2 text-white/50 text-xs">
          <ShieldCheck size={16} className="shrink-0" />
          <span>Your information is secure and will never be shared.</span>
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col p-5 sm:p-8 sm:overflow-y-auto relative">
        {status === "disqualified" && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-10">
            <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">
              <PlayCircle size={28} className="text-indigo-600" />
            </div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              We might not be the right fit just yet
            </h2>
            <p className="text-neutral-600 max-w-sm">
              Based on your answers, it doesn&apos;t look like we&apos;re the right fit at
              the moment. In the meantime, check out our YouTube channel — we
              share a lot of free resources there that you may find valuable.
            </p>
            <a
              href={YOUTUBE_URL}
              target="_top"
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 hover:brightness-110 transition"
            >
              Visit our YouTube channel
              <ArrowRight size={18} />
            </a>
          </div>
        )}

        {status === "success" && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-10">
            <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
              <ShieldCheck size={28} className="text-emerald-500" />
            </div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              Thanks for your submission!
            </h2>
            <p className="text-neutral-600 max-w-sm">
              We&apos;ve sent an email with your next steps. If you don&apos;t
              see it in your inbox, please check your spam folder.
            </p>
            <p className="text-neutral-500 text-sm max-w-sm">
              If you find it there, kindly move it to your inbox so you
              don&apos;t miss future updates from us.
            </p>
            <button
              type="button"
              onClick={() => postToParent("close")}
              className="mt-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 hover:brightness-110 transition"
            >
              Close
            </button>
          </div>
        )}

        {status !== "disqualified" && status !== "success" && (
          <>
            <p className="text-sm font-medium text-indigo-600 mb-2">
              Step {step + 1} of {TOTAL_STEPS}
            </p>
            <SegmentedProgress step={step} />

            <div className="mt-5 flex-1">
              <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
                {STEPS[step].heading}
              </h2>

              {step === 0 && (
                <div className="flex flex-col gap-3 mt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="First name" required error={errors.firstName}>
                      <div className={inputWrapClass}>
                        <User size={18} className={inputIconClass} />
                        <input
                          className={inputClass}
                          placeholder="First name"
                          value={data.firstName}
                          onChange={(e) => update("firstName", e.target.value)}
                        />
                      </div>
                    </Field>
                    <Field label="Last name" required error={errors.lastName}>
                      <div className={inputWrapClass}>
                        <User size={18} className={inputIconClass} />
                        <input
                          className={inputClass}
                          placeholder="Last name"
                          value={data.lastName}
                          onChange={(e) => update("lastName", e.target.value)}
                        />
                      </div>
                    </Field>
                  </div>
                  <Field label="Email address" required error={errors.email}>
                    <div className={inputWrapClass}>
                      <Mail size={18} className={inputIconClass} />
                      <input
                        type="email"
                        className={inputClass}
                        placeholder="you@example.com"
                        value={data.email}
                        onChange={(e) => update("email", e.target.value)}
                      />
                    </div>
                  </Field>
                  <Field label="Phone number" required error={errors.phone}>
                    <div className={inputWrapClass}>
                      <Phone size={18} className={inputIconClass} />
                      <input
                        type="tel"
                        className={inputClass}
                        placeholder="(123) 456-7890"
                        value={data.phone}
                        onChange={(e) => update("phone", e.target.value)}
                      />
                    </div>
                  </Field>
                  <Field label="Business name" optional>
                    <div className={inputWrapClass}>
                      <Building2 size={18} className={inputIconClass} />
                      <input
                        className={inputClass}
                        placeholder="Your business name"
                        value={data.business}
                        onChange={(e) => update("business", e.target.value)}
                      />
                    </div>
                  </Field>
                  <Field label="Website" optional>
                    <div className={inputWrapClass}>
                      <Globe size={18} className={inputIconClass} />
                      <input
                        className={inputClass}
                        placeholder="https://yourwebsite.com"
                        value={data.website}
                        onChange={(e) => update("website", e.target.value)}
                      />
                    </div>
                  </Field>
                </div>
              )}

              {step === 1 && (
                <OptionList
                  options={GOAL_OPTIONS}
                  value={data.goal}
                  onSelect={(v) => update("goal", v)}
                />
              )}

              {step === 2 && (
                <OptionList
                  options={BUDGET_OPTIONS}
                  value={data.budget}
                  onSelect={(v) => update("budget", v)}
                />
              )}

              {step === 3 && (
                <OptionList
                  options={TIMELINE_OPTIONS}
                  value={data.timeline}
                  onSelect={(v) => update("timeline", v)}
                />
              )}

              {step === 4 && (
                <div className="mt-6">
                  <textarea
                    rows={5}
                    className={`${inputClass} pl-4`}
                    placeholder="Tell us a bit about your business..."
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

            <div className="flex justify-between items-center mt-6">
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
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 hover:brightness-110 transition"
                >
                  Continue
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={status === "submitting"}
                  className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 hover:brightness-110 transition disabled:opacity-60"
                >
                  {status === "submitting" ? "Submitting..." : "Submit"}
                </button>
              )}
            </div>

            <p className="flex items-center justify-center gap-1.5 text-xs text-neutral-400 mt-3">
              <Lock size={12} />
              Takes about 2 minutes to complete
            </p>
          </>
        )}
      </div>
    </div>
  );
}
