export interface MailResult {
  sent: boolean;
  provider?: "resend" | "webhook";
  reason?: string;
}

export function formatApplicationId(uuid: string): string {
  return `APTLC-${uuid.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

export function formatAppointmentId(uuid: string): string {
  return `APTLC-APP-${uuid.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

export function formatEmailDate(iso?: string | null): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getWebsiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    "https://aptlc.vercel.app"
  );
}

function formatLocationLabel(district: string, mandal?: string | null, village?: string | null): string {
  const parts = [district, mandal, village].map((p) => (p || "").trim()).filter(Boolean);
  return parts.join(" / ");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapHtmlShell(title: string, bodyHtml: string): string {
  return `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 24px; background: #F8FAFC; color: #111111;">
      <div style="background: linear-gradient(135deg, #087FC1, #19BCEB); padding: 24px; border-radius: 18px; color: #FFFFFF;">
        <p style="margin: 0; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D5FF63; font-weight: 600;">
          APTLC • Andhra Pradesh &amp; Telangana Leadership Council
        </p>
        <h1 style="margin: 8px 0 0; font-size: 20px; font-weight: 600; color: #FFFFFF;">
          ${escapeHtml(title)}
        </h1>
      </div>
      <div style="background: #FFFFFF; padding: 24px; border-radius: 18px; margin-top: 16px; border: 1px solid #E5E7EB; line-height: 1.65; font-size: 14px; color: #171717;">
        ${bodyHtml}
      </div>
    </div>
  `;
}

export interface EmailAttachment {
  filename: string;
  mimeType: string;
  contentBase64: string;
}

async function dispatchEmail(
  recipient: string | null | undefined,
  subject: string,
  text: string,
  html: string,
  meta?: Record<string, string>,
  attachments?: EmailAttachment[]
): Promise<MailResult> {
  const to = (recipient || "").trim();
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return {
      sent: false,
      reason: "Applicant did not provide a valid email address.",
    };
  }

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
          to: [to],
          subject,
          text,
          html,
          ...(attachments && attachments.length > 0
            ? {
                attachments: attachments.map((a) => ({
                  filename: a.filename,
                  content: a.contentBase64,
                })),
              }
            : {}),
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
          to,
          subject,
          text,
          html,
          ...meta,
          ...(attachments && attachments.length > 0 ? { attachments } : {}),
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

export interface RegistrationEmailParams {
  to?: string | null;
  applicantName: string;
  coordinatorPosition: string;
  applicationId: string;
  stateName: string;
  districtName: string;
  mandalName?: string | null;
  villageName?: string | null;
  registrationDate: string;
}

export async function sendRegistrationReceivedEmail(
  params: RegistrationEmailParams
): Promise<MailResult> {
  const websiteUrl = getWebsiteUrl();
  const regionLabel = formatLocationLabel(
    params.districtName,
    params.mandalName,
    params.villageName
  );
  const subject = `APTLC Registration Received – ${params.applicationId}`;

  const text = [
    `Dear ${params.applicantName},`,
    "",
    `Greetings from APTLC – Andhra Pradesh & Telangana Leadership Council!`,
    "",
    `Thank you for expressing your interest in becoming a part of the APTLC Leadership Network.`,
    "",
    `We are pleased to inform you that your registration for the position of ${params.coordinatorPosition} – ${regionLabel} has been successfully received.`,
    "",
    `Your interest in taking leadership responsibility and contributing towards building a strong, organized, and connected community across Andhra Pradesh and Telangana is appreciated.`,
    "",
    `What happens next?`,
    `- Your registration details will be reviewed by the APTLC administration.`,
    `- The leadership team will evaluate your application based on the position and regional requirements.`,
    `- You will receive an email notification once a decision has been made.`,
    "",
    `Application Details:`,
    `- Application ID: ${params.applicationId}`,
    `- Name: ${params.applicantName}`,
    `- Position Applied: ${params.coordinatorPosition}`,
    `- State: ${params.stateName}`,
    `- District: ${params.districtName}`,
    `- Registration Date: ${params.registrationDate}`,
    `- Current Status: Under Review`,
    "",
    `Please note that submission of this registration does not automatically confirm an appointment. The final decision will be communicated officially by APTLC.`,
    "",
    `Thank you for taking the initiative to become part of this leadership journey.`,
    "",
    `Together We Lead. Together We Grow.`,
    "",
    `Warm Regards,`,
    `APTLC Administration Team`,
    `Andhra Pradesh & Telangana Leadership Council`,
    websiteUrl,
  ].join("\n");

  const html = wrapHtmlShell(
    `Registration Received (${params.applicationId})`,
    `
      <p style="margin-top:0;">Dear <strong>${escapeHtml(params.applicantName)}</strong>,</p>
      <p>Greetings from APTLC – Andhra Pradesh &amp; Telangana Leadership Council!</p>
      <p>Thank you for expressing your interest in becoming a part of the APTLC Leadership Network.</p>
      <p>We are pleased to inform you that your registration for the position of <strong>${escapeHtml(params.coordinatorPosition)} – ${escapeHtml(regionLabel)}</strong> has been successfully received.</p>
      <p>Your interest in taking leadership responsibility and contributing towards building a strong, organized, and connected community across Andhra Pradesh and Telangana is appreciated.</p>
      <p style="font-weight:600; color:#087FC1; margin-bottom:6px;">What happens next?</p>
      <ul style="margin-top:0; padding-left:20px;">
        <li>Your registration details will be reviewed by the APTLC administration.</li>
        <li>The leadership team will evaluate your application based on the position and regional requirements.</li>
        <li>You will receive an email notification once a decision has been made.</li>
      </ul>
      <div style="background:#F1F3F5; border-radius:12px; padding:16px; margin:16px 0;">
        <p style="margin:0 0 8px; font-weight:600; color:#111111;">Application Details:</p>
        <p style="margin:2px 0;"><strong>Application ID:</strong> ${escapeHtml(params.applicationId)}</p>
        <p style="margin:2px 0;"><strong>Name:</strong> ${escapeHtml(params.applicantName)}</p>
        <p style="margin:2px 0;"><strong>Position Applied:</strong> ${escapeHtml(params.coordinatorPosition)}</p>
        <p style="margin:2px 0;"><strong>State:</strong> ${escapeHtml(params.stateName)}</p>
        <p style="margin:2px 0;"><strong>District:</strong> ${escapeHtml(params.districtName)}</p>
        <p style="margin:2px 0;"><strong>Registration Date:</strong> ${escapeHtml(params.registrationDate)}</p>
        <p style="margin:2px 0;"><strong>Current Status:</strong> Under Review</p>
      </div>
      <p>Please note that submission of this registration does not automatically confirm an appointment. The final decision will be communicated officially by APTLC.</p>
      <p>Thank you for taking the initiative to become part of this leadership journey.</p>
      <p style="font-weight:600; color:#087FC1;">Together We Lead. Together We Grow.</p>
      <p style="margin-bottom:0;">Warm Regards,<br/><strong>APTLC Administration Team</strong><br/>Andhra Pradesh &amp; Telangana Leadership Council<br/><a href="${escapeHtml(websiteUrl)}" style="color:#087FC1;">${escapeHtml(websiteUrl)}</a></p>
    `
  );

  return dispatchEmail(params.to, subject, text, html, {
    type: "registration_received",
    applicationId: params.applicationId,
  });
}

export interface LeaderAppointmentEmailParams {
  to?: string | null;
  fullName: string;
  roleType: "district" | "mandal";
  coordinatorPosition?: string;
  districtName: string;
  mandalName?: string | null;
  villageName?: string | null;
  stateName?: string | null;
  appointmentId?: string;
  appointmentDate?: string;
  reportingAuthority?: string;
}

export async function sendLeaderAppointmentEmail(
  params: LeaderAppointmentEmailParams
): Promise<MailResult> {
  const websiteUrl = getWebsiteUrl();
  const coordinatorPosition =
    params.coordinatorPosition?.trim() ||
    (params.roleType === "mandal" ? "Mandal Coordinator" : "District Coordinator");
  const mandalVal = (params.mandalName || "").trim() || "—";
  const villageVal = (params.villageName || "").trim() || "—";
  const stateVal = (params.stateName || "").trim() || "Andhra Pradesh / Telangana";
  const regionLabel = formatLocationLabel(
    params.districtName,
    params.mandalName,
    params.villageName
  );
  const appointmentId = params.appointmentId || formatAppointmentId(crypto.randomUUID());
  const appointmentDate = params.appointmentDate || formatEmailDate();
  const reportingAuthority =
    params.reportingAuthority?.trim() ||
    (params.roleType === "mandal"
      ? "District Coordinator & Community Head, APTLC"
      : "Community Head, APTLC");

  const subject = `APTLC Appointment Confirmation – ${coordinatorPosition} (${appointmentId})`;

  const text = [
    `Dear ${params.fullName},`,
    "",
    `Heartiest Congratulations!`,
    "",
    `We are delighted to inform you that your application has been officially approved, and you have been appointed as:`,
    "",
    `${coordinatorPosition} – APTLC`,
    "",
    `For the region: ${regionLabel}, ${stateVal}`,
    "",
    `On behalf of the Andhra Pradesh & Telangana Leadership Council (APTLC), we warmly welcome you to the APTLC Leadership Network.`,
    "",
    `This appointment is an opportunity to take responsibility, demonstrate leadership, connect with people, and contribute towards building a strong and well-organized community across Andhra Pradesh and Telangana.`,
    "",
    `Your Appointment Details:`,
    `- Name: ${params.fullName}`,
    `- Designation: ${coordinatorPosition}`,
    `- State: ${stateVal}`,
    `- District: ${params.districtName}`,
    `- Mandal: ${mandalVal}`,
    `- Village: ${villageVal}`,
    `- Appointment ID: ${appointmentId}`,
    `- Appointment Date: ${appointmentDate}`,
    `- Reporting Authority: ${reportingAuthority}`,
    "",
    `Your Responsibilities`,
    "",
    `As an APTLC Coordinator, you are expected to:`,
    `1. Strengthen community connectivity and engagement in your assigned region.`,
    `2. Coordinate with the respective leadership teams.`,
    `3. Identify and encourage potential leaders.`,
    `4. Maintain effective communication and submit regular updates.`,
    `5. Participate in APTLC meetings, initiatives, and organizational activities.`,
    `6. Work with commitment, transparency, discipline, and accountability.`,
    "",
    `A Word About Your Responsibility`,
    "",
    `Leadership is not just about holding a designation; it is about taking ownership, creating opportunities for others, and working together towards a common vision.`,
    "",
    `We believe that your involvement and dedication will contribute meaningfully to the growth of APTLC and the MST Blockchain ecosystem.`,
    "",
    `We look forward to working with you and building something remarkable together.`,
    "",
    `Congratulations once again on your appointment!`,
    "",
    `One Vision. Two States. One Leadership Family.`,
    "",
    `Together We Lead. Together We Grow.`,
    "",
    `Warm Regards,`,
    `Community Head`,
    `Andhra Pradesh & Telangana Leadership Council (APTLC)`,
    websiteUrl,
  ].join("\n");

  const html = wrapHtmlShell(
    `Heartiest Congratulations! (${appointmentId})`,
    `
      <p style="margin-top:0;">Dear <strong>${escapeHtml(params.fullName)}</strong>,</p>
      <p style="font-size:16px; font-weight:600; color:#087FC1;">Heartiest Congratulations!</p>
      <p>We are delighted to inform you that your application has been officially approved, and you have been appointed as:</p>
      <div style="background:#D5FF63; color:#111111; border-radius:12px; padding:16px; margin:12px 0;">
        <p style="margin:0; font-size:17px; font-weight:700;">${escapeHtml(coordinatorPosition)} – APTLC</p>
        <p style="margin:4px 0 0; font-size:13px;">For the region: ${escapeHtml(regionLabel)}, ${escapeHtml(stateVal)}</p>
      </div>
      <p>On behalf of the Andhra Pradesh &amp; Telangana Leadership Council (APTLC), we warmly welcome you to the APTLC Leadership Network.</p>
      <p>This appointment is an opportunity to take responsibility, demonstrate leadership, connect with people, and contribute towards building a strong and well-organized community across Andhra Pradesh and Telangana.</p>
      <div style="background:#F1F3F5; border-radius:12px; padding:16px; margin:16px 0;">
        <p style="margin:0 0 8px; font-weight:600; color:#111111;">Your Appointment Details:</p>
        <p style="margin:2px 0;"><strong>Name:</strong> ${escapeHtml(params.fullName)}</p>
        <p style="margin:2px 0;"><strong>Designation:</strong> ${escapeHtml(coordinatorPosition)}</p>
        <p style="margin:2px 0;"><strong>State:</strong> ${escapeHtml(stateVal)}</p>
        <p style="margin:2px 0;"><strong>District:</strong> ${escapeHtml(params.districtName)}</p>
        <p style="margin:2px 0;"><strong>Mandal:</strong> ${escapeHtml(mandalVal)}</p>
        <p style="margin:2px 0;"><strong>Village:</strong> ${escapeHtml(villageVal)}</p>
        <p style="margin:2px 0;"><strong>Appointment ID:</strong> ${escapeHtml(appointmentId)}</p>
        <p style="margin:2px 0;"><strong>Appointment Date:</strong> ${escapeHtml(appointmentDate)}</p>
        <p style="margin:2px 0;"><strong>Reporting Authority:</strong> ${escapeHtml(reportingAuthority)}</p>
      </div>
      <p style="font-weight:600; color:#087FC1; margin-bottom:6px;">Your Responsibilities</p>
      <p style="margin-top:0;">As an APTLC Coordinator, you are expected to:</p>
      <ol style="padding-left:20px;">
        <li>Strengthen community connectivity and engagement in your assigned region.</li>
        <li>Coordinate with the respective leadership teams.</li>
        <li>Identify and encourage potential leaders.</li>
        <li>Maintain effective communication and submit regular updates.</li>
        <li>Participate in APTLC meetings, initiatives, and organizational activities.</li>
        <li>Work with commitment, transparency, discipline, and accountability.</li>
      </ol>
      <p style="font-weight:600; color:#087FC1; margin-bottom:6px;">A Word About Your Responsibility</p>
      <p>Leadership is not just about holding a designation; it is about taking ownership, creating opportunities for others, and working together towards a common vision.</p>
      <p>We believe that your involvement and dedication will contribute meaningfully to the growth of APTLC and the MST Blockchain ecosystem.</p>
      <p>We look forward to working with you and building something remarkable together.</p>
      <p><strong>Congratulations once again on your appointment!</strong></p>
      <p style="font-weight:600; color:#087FC1;">One Vision. Two States. One Leadership Family.<br/>Together We Lead. Together We Grow.</p>
      <p style="margin-bottom:0;">Warm Regards,<br/><strong>Community Head</strong><br/>Andhra Pradesh &amp; Telangana Leadership Council (APTLC)<br/><a href="${escapeHtml(websiteUrl)}" style="color:#087FC1;">${escapeHtml(websiteUrl)}</a></p>
    `
  );

  return dispatchEmail(params.to, subject, text, html, {
    type: "application_approved",
    appointmentId,
  });
}

export interface RejectionEmailParams {
  to?: string | null;
  applicantName: string;
  coordinatorPosition: string;
  applicationId: string;
  stateName: string;
  districtName: string;
  mandalName?: string | null;
  villageName?: string | null;
  rejectionReason: string;
}

export async function sendRejectionEmail(
  params: RejectionEmailParams
): Promise<MailResult> {
  const websiteUrl = getWebsiteUrl();
  const regionLabel = formatLocationLabel(
    params.districtName,
    params.mandalName,
    params.villageName
  );
  const reason =
    params.rejectionReason.trim() ||
    "Current regional leadership positions are filled or aligned with immediate organizational priorities.";
  const subject = `APTLC Application Update – ${params.applicationId}`;

  const text = [
    `Dear ${params.applicantName},`,
    "",
    `Greetings from APTLC – Andhra Pradesh & Telangana Leadership Council!`,
    "",
    `Thank you for your interest in joining the APTLC Leadership Network and for taking the initiative to apply for the position of ${params.coordinatorPosition} – ${regionLabel}.`,
    "",
    `After carefully reviewing your registration, we regret to inform you that your application has not been approved at this time.`,
    "",
    `Application Details:`,
    `- Application ID: ${params.applicationId}`,
    `- Name: ${params.applicantName}`,
    `- Position Applied: ${params.coordinatorPosition}`,
    `- State: ${params.stateName}`,
    `- District: ${params.districtName}`,
    `- Application Status: Not Approved`,
    "",
    `Reason for Decision:`,
    reason,
    "",
    `Please understand that this decision is based on the current organizational requirements, leadership structure, and selection considerations.`,
    "",
    `We sincerely appreciate your willingness to contribute to APTLC. This decision does not diminish the value of your interest or your potential to contribute to the community.`,
    "",
    `We encourage you to remain actively connected with the APTLC network and continue participating in community initiatives. You may also explore future leadership opportunities when registrations reopen or when suitable positions become available.`,
    "",
    `Thank you for your understanding and continued support.`,
    "",
    `Together We Lead. Together We Grow.`,
    "",
    `Warm Regards,`,
    `APTLC Administration Team`,
    `Andhra Pradesh & Telangana Leadership Council`,
    websiteUrl,
  ].join("\n");

  const html = wrapHtmlShell(
    `Application Update (${params.applicationId})`,
    `
      <p style="margin-top:0;">Dear <strong>${escapeHtml(params.applicantName)}</strong>,</p>
      <p>Greetings from APTLC – Andhra Pradesh &amp; Telangana Leadership Council!</p>
      <p>Thank you for your interest in joining the APTLC Leadership Network and for taking the initiative to apply for the position of <strong>${escapeHtml(params.coordinatorPosition)} – ${escapeHtml(regionLabel)}</strong>.</p>
      <p>After carefully reviewing your registration, we regret to inform you that your application has not been approved at this time.</p>
      <div style="background:#F1F3F5; border-radius:12px; padding:16px; margin:16px 0;">
        <p style="margin:0 0 8px; font-weight:600; color:#111111;">Application Details:</p>
        <p style="margin:2px 0;"><strong>Application ID:</strong> ${escapeHtml(params.applicationId)}</p>
        <p style="margin:2px 0;"><strong>Name:</strong> ${escapeHtml(params.applicantName)}</p>
        <p style="margin:2px 0;"><strong>Position Applied:</strong> ${escapeHtml(params.coordinatorPosition)}</p>
        <p style="margin:2px 0;"><strong>State:</strong> ${escapeHtml(params.stateName)}</p>
        <p style="margin:2px 0;"><strong>District:</strong> ${escapeHtml(params.districtName)}</p>
        <p style="margin:2px 0;"><strong>Application Status:</strong> Not Approved</p>
      </div>
      <div style="background:#FEF2F2; border:1px solid #FECACA; border-radius:12px; padding:14px; margin:16px 0;">
        <p style="margin:0 0 4px; font-weight:600; color:#991B1B;">Reason for Decision:</p>
        <p style="margin:0; color:#7F1D1D;">${escapeHtml(reason)}</p>
      </div>
      <p>Please understand that this decision is based on the current organizational requirements, leadership structure, and selection considerations.</p>
      <p>We sincerely appreciate your willingness to contribute to APTLC. This decision does not diminish the value of your interest or your potential to contribute to the community.</p>
      <p>We encourage you to remain actively connected with the APTLC network and continue participating in community initiatives. You may also explore future leadership opportunities when registrations reopen or when suitable positions become available.</p>
      <p>Thank you for your understanding and continued support.</p>
      <p style="font-weight:600; color:#087FC1;">Together We Lead. Together We Grow.</p>
      <p style="margin-bottom:0;">Warm Regards,<br/><strong>APTLC Administration Team</strong><br/>Andhra Pradesh &amp; Telangana Leadership Council<br/><a href="${escapeHtml(websiteUrl)}" style="color:#087FC1;">${escapeHtml(websiteUrl)}</a></p>
    `
  );

  return dispatchEmail(params.to, subject, text, html, {
    type: "application_rejected",
    applicationId: params.applicationId,
  });
}

export interface BroadcastEmailParams {
  to: string;
  recipientName: string;
  subject: string;
  message: string;
  attachments?: EmailAttachment[];
}

export async function sendBroadcastEmail(
  params: BroadcastEmailParams
): Promise<MailResult> {
  const websiteUrl = getWebsiteUrl();
  const safeSubject = params.subject.trim();
  const cleanMsg = params.message.trim();

  const text = [
    `Dear ${params.recipientName || "Leader"},`,
    "",
    cleanMsg,
    "",
    `Together We Lead. Together We Grow.`,
    "",
    `Warm Regards,`,
    `APTLC Administration Team`,
    `Andhra Pradesh & Telangana Leadership Council`,
    websiteUrl,
  ].join("\n");

  const htmlMsg = escapeHtml(cleanMsg).replace(/\r?\n/g, "<br/>");
  const html = wrapHtmlShell(
    safeSubject,
    `
      <p style="margin-top:0;">Dear <strong>${escapeHtml(params.recipientName || "Leader")}</strong>,</p>
      <div style="margin: 12px 0 18px;">${htmlMsg}</div>
      <p style="font-weight:600; color:#087FC1;">One Vision. Two States. One Leadership Family.<br/>Together We Lead. Together We Grow.</p>
      <p style="margin-bottom:0;">Warm Regards,<br/><strong>APTLC Administration Team</strong><br/>Andhra Pradesh &amp; Telangana Leadership Council<br/><a href="${escapeHtml(websiteUrl)}" style="color:#087FC1;">${escapeHtml(websiteUrl)}</a></p>
    `
  );

  return dispatchEmail(
    params.to,
    safeSubject,
    text,
    html,
    { type: "leader_broadcast" },
    params.attachments
  );
}
