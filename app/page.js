import Script from "next/script";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50">
      <main className="flex flex-col items-center gap-6 text-center px-6">
        <h1 className="text-3xl font-semibold">Innovative Flows</h1>
        <p className="max-w-md text-zinc-600">
          This is a demo page for testing the lead form overlay. Click the
          button below to open it, just like it will appear on the actual
          WordPress site.
        </p>
        <button className="lead-form-trigger px-6 py-3 rounded-lg bg-neutral-900 text-white font-medium">
          Get Started
        </button>
      </main>
      <Script src="/embed.js" strategy="afterInteractive" />
    </div>
  );
}
