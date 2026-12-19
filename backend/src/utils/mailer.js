import nodemailer from "nodemailer";
import { env } from "../config/env.js";

export function isSmtpConfigured() {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendInviteEmail({ to, role, companyName, inviteUrl }) {
  if (!isSmtpConfigured()) {
    return false;
  }

  const transport = getTransporter();
  await transport.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: `You're invited to join ${companyName} on TaskFlow`,
    text: `You have been invited to join ${companyName} as ${role}.\n\nAccept your invitation here (valid for 7 days):\n${inviteUrl}\n`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 520px; margin: 0 auto; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Join ${companyName} on TaskFlow</h2>
        <p style="font-size: 14px; color: #475569;">
          You have been invited with the role <strong>${role}</strong>.
        </p>
        <p style="margin: 20px 0;">
          <a href="${inviteUrl}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 500;">
            Accept Invitation
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">
          This link expires in 7 days. If the button does not work, copy and paste this URL:<br/>
          ${inviteUrl}
        </p>
      </div>
    `,
  });

  return true;
}
