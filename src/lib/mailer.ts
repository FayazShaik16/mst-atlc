export interface LeaderAppointmentEmailParams {
  to?: string | null;
  fullName: string;
  roleType: "district" | "mandal";
  districtName: string;
  mandalName?: string | null;
  stateName?: string | null;
}

export interface MailResult {
  sent: boolean;
  provider?: "resend" | "webhook";
  reason?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendLeaderAppointmentEmail(
  params: LeaderAppointmentEmailParams
): Promise<MailResult> {
  const recipient = (params.to || "").trim();
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return {
      sent: false,
      reason: "Submitter did not provide a valid email address.",
    };
  }

  const placeLabel =
    params.roleType === "mandal" && params.mandalName
      ? `${params.mandalName} Mandal, ${params.districtName} District`
      : `${params.districtName} District`;
  const roleLabel =
    params.roleType === "mandal" ? "Mandal Leader" : "District Leader";
  const stateSuffix = params.stateName ? ` (${params.stateName})` : "";

  const subject = `APTLC Appointment Confirmation — ${roleLabel} for ${placeLabel}`;
  const textBody = [
    `Dear ${params.fullName},`,
    "",
    `Congratulations! Your leadership submission to the Andhra Pradesh & Telangana Leadership Council (APTLC) has been reviewed and accepted.`,
    "",
    `You have been appointed as the ${roleLabel} for ${placeLabel}${stateSuffix}.`,
    `Your name has now been synced and published on the official APTLC interactive map.`,
    "",
    `For any questions or coordination details, please reach out to aptlc.connect@gmail.com.`,
    "",
    `One Vision. Two States. One Leadership Family.`,
    `Together We Lead. Together We Grow.`,
    `— APTLC Team`,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; background: #F8FAFC; color: #111111;">
      <div style="background: linear-gradient(135deg, #087FC1, #19BCEB); padding: 24px; border-radius: 18px; color: #FFFFFF;">
        <p style="margin: 0; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D5FF63; font-weight: 600;">
          APTLC • Andhra Pradesh &amp; Telangana Leadership Council
        </p>
        <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 600;">
          Leadership Appointment Confirmation
        </h1>
      </div>
      <div style="background: #FFFFFF; padding: 24px; border-radius: 18px; margin-top: 16px; border: 1px solid #E5E7EB;">
        <p style="margin-top: 0;">Dear <strong>${escapeHtml(params.fullName)}</strong>,</p>
        <p style="line-height: 1.6; color: #171717;">
          Your submission to the <strong>Andhra Pradesh &amp; Telangana Leadership Council (APTLC)</strong> has been accepted by the administration team.
        </p>
        <div style="background: #F1F3F5; padding: 16px; border-radius: 12px; margin: 16px 0;">
          <p style="margin: 0; font-size: 12px; color: #595959; text-transform: uppercase;">Assigned Leadership Role</p>
          <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #087FC1;">
            ${escapeHtml(roleLabel)} — ${escapeHtml(placeLabel)}${escapeHtml(stateSuffix)}
          </p>
        </div>
        <p style="line-height: 1.6; color: #171717;">
          Your name is now published on the official APTLC interactive map for your region. For further coordination, please contact
          <a href="mailto:aptlc.connect@gmail.com" style="color: #087FC1; font-weight: 600;">aptlc.connect@gmail.com</a>.
        </p>
        <p style="margin-bottom: 0; font-size: 13px; color: #595959;">
          One Vision. Two States. One Leadership Family.<br/>
          <strong>Together We Lead. Together We Grow.</strong>
        </p>
      </div>
    </div>
  `;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.EMAIL_FROM?.trim() || "APTLC <onboarding@resend.dev>";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (res.ok) {
        return { sent: true, provider: "resend" };
      }
      const errTxt = await res.text();
      return {
        sent: false,
        provider: "resend",
        reason: `Resend rejected request (${res.status}): ${errTxt.slice(0, 140)}`,
      };
    } catch (err) {
      return {
        sent: false,
        provider: "resend",
        reason: err instanceof Error ? err.message : "Resend request failed.",
      };
    }
  }

  const webhookUrl = process.env.SMTP_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: recipient,
          subject,
          text: textBody,
          html: htmlBody,
          roleType: params.roleType,
          districtName: params.districtName,
          mandalName: params.mandalName || "",
        }),
      });
      if (res.ok) {
        return { sent: true, provider: "webhook" };
      }
      return {
        sent: false,
        provider: "webhook",
        reason: `Webhook returned HTTP ${res.status}`,
      };
    } catch (err) {
      return {
        sent: false,
        provider: "webhook",
        reason: err instanceof Error ? err.message : "Webhook request failed.",
      };
    }
  }

  return {
    sent: false,
    reason:
      "Email service not configured (add RESEND_API_KEY or SMTP_WEBHOOK_URL in environment variables).",
  };
}
