export async function POST(request: Request) {
  const unavailable =
    "We couldn’t confirm your inquiry. Please call or message us on WhatsApp.";
  if (
    !request.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  ) {
    return Response.json(
      { message: "Invalid inquiry format." },
      { status: 415 },
    );
  }

  const body = await request.text();
  if (body.length > 42000) {
    return Response.json(
      { message: "The inquiry is too long." },
      { status: 413 },
    );
  }

  const form = new URLSearchParams(body);
  const name = (form.get("name") ?? "").trim();
  const email = (form.get("email") ?? "").trim();
  const message = (form.get("message") ?? "").trim();
  if (
    !name ||
    name.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    message.length < 10 ||
    message.length > 3000
  ) {
    return Response.json(
      { message: "Please enter a valid name, email and message." },
      { status: 400 },
    );
  }

  let saved = false;
  try {
    const inbox = await fetch("http://127.0.0.1:3003/shop-inquiries", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({name,email,message}),
      signal: AbortSignal.timeout(12000),
    });
    saved = inbox.ok;
  } catch {
    // Email can still deliver this inquiry while the inbox is offline.
  }
  const fallback = () => saved
    ? Response.json({message:"Your inquiry reached our parts counter."})
    : Response.json({message:unavailable},{status:503});
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !from || !to) {
    return fallback();
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: "Website inquiry | Suzuki Auto Centre",
        text: ["Name: " + name, "Email: " + email, "", message].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return fallback();
    }
    return Response.json({ message: "Your inquiry was sent." });
  } catch {
    return fallback();
  }
}
