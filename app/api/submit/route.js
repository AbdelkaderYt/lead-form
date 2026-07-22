const WEBHOOK_URL = process.env.LEAD_FORM_WEBHOOK_URL;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  if (!WEBHOOK_URL) {
    return Response.json(
      { error: "LEAD_FORM_WEBHOOK_URL is not configured" },
      { status: 500 }
    );
  }

  const data = await request.json();

  const required = ["firstName", "lastName", "email", "phone", "goal", "budget", "timeline", "description"];
  for (const field of required) {
    if (!data[field] || !String(data[field]).trim()) {
      return Response.json({ error: `Missing field: ${field}` }, { status: 400 });
    }
  }
  if (!EMAIL_REGEX.test(data.email.trim())) {
    return Response.json({ error: "Invalid email" }, { status: 400 });
  }

  const payload = {
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    business: (data.business || "").trim(),
    website: (data.website || "").trim(),
    goal: data.goal,
    budget: data.budget,
    timeline: data.timeline,
    description: data.description.trim(),
    submittedAt: new Date().toISOString(),
  };

  const webhookRes = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!webhookRes.ok) {
    return Response.json({ error: "Webhook delivery failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
