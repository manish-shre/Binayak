"use server";

import { createTransport } from "nodemailer";
import { z } from "zod";
import { getBlock } from "@/lib/content";
import { db } from "@/lib/db";
import { invalid, type FormState } from "@/lib/validate";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100, "Use at most 100 characters"),
  email: z.email("Enter a valid email address").max(190),
  phone: z.string().trim().max(40, "Use at most 40 characters"),
  topic: z.string().trim().max(100),
  body: z.string().trim().min(10, "Write at least 10 characters").max(5000, "Use at most 5000 characters"),
});
const sent: FormState = { ok: true, message: "Thank you. Your message was sent." };

export async function sendMessage(_prev: FormState, form: FormData): Promise<FormState> {
  // Hidden field: people never see it, simple bots fill it in.
  if (form.get("website")) return sent;
  const get = (k: string) => String(form.get(k) ?? "");
  const parsed = schema.safeParse({ name: get("name"), email: get("email").trim().toLowerCase(), phone: get("phone"), topic: get("topic"), body: get("body") });
  if (!parsed.success) return { ...invalid(parsed.error)!, message: "Not sent. Check the marked fields." };
  const { phone, topic, ...rest } = parsed.data;

  try {
    const recent = await db.message.count({ where: { email: rest.email, createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } } });
    if (recent >= 5) return { ok: false, message: "You have sent several messages already. Try again in an hour." };
    await db.message.create({ data: { ...rest, phone: phone || null, topic: topic || null } });
  } catch (e) {
    console.error("Message not saved", e);
    return { ok: false, message: "Your message could not be sent. Try again, or write by email." };
  }

  // The saved message is what counts, so a mail failure is only logged.
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (SMTP_HOST && SMTP_USER) {
    try {
      const port = Number(SMTP_PORT || 465);
      const { email: to } = await getBlock("settings.contact");
      await createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASSWORD }, connectionTimeout: 8000, socketTimeout: 8000 }).sendMail({
        from: SMTP_USER, to, replyTo: rest.email,
        subject: `Website message from ${rest.name}`,
        text: [`Name: ${rest.name}`, `Email: ${rest.email}`, ...(phone ? [`Phone: ${phone}`] : []), ...(topic ? [`Topic: ${topic}`] : []), "", rest.body].join("\n"),
      });
    } catch (e) {
      console.error("Message saved, but the email failed", e);
    }
  }
  return sent;
}
