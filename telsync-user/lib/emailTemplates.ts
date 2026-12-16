
function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

export function customerConfirmationEmail(data: {
  name: string;
  reference: string;
  total: number;
  currency: string;
}) {
  const name = escapeHtml(data.name);
  const reference = escapeHtml(data.reference);
  const total = escapeHtml(
    `${data.currency} ${data.total.toFixed(2)}`
  );

  return `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;background:#f4f6f9;font-family:Arial,sans-serif;color:#1f2937;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 15px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0"
            style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">

            <tr>
              <td style="background:#111827;padding:30px;text-align:center;">
                <h1 style="color:#ffffff;margin:0;font-size:26px;">Telsyncrypt</h1>
                <p style="color:#d1d5db;margin-bottom:0;">Request Confirmation</p>
              </td>
            </tr>

            <tr>
              <td style="padding:35px 30px;">
                <h2 style="margin-top:0;color:#111827;">Hello ${name},</h2>

                <p style="font-size:15px;line-height:1.7;color:#4b5563;">
                  Thank you for choosing Telsyncrypt. We have successfully
                  received your encryption request.
                </p>

                <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin:25px 0;">
                  <p style="margin:0 0 8px;color:#6b7280;font-size:13px;">
                    YOUR REFERENCE NUMBER
                  </p>
                  <h2 style="margin:0;color:#111827;letter-spacing:1px;">
                    ${reference}
                  </h2>
                  <hr style="border:0;border-top:1px solid #e5e7eb;margin:18px 0;">
                  <p style="margin:0;color:#6b7280;font-size:13px;">
                    REQUEST TOTAL
                  </p>
                  <h2 style="margin:8px 0 0;color:#111827;">${total}</h2>
                </div>

                <p style="font-size:15px;line-height:1.7;color:#4b5563;">
                  Your request is currently awaiting payment verification.
                  We will notify you when there is an update.
                </p>

                <p style="font-size:14px;color:#6b7280;margin-top:30px;">
                  Please keep your reference number for future enquiries.
                </p>
              </td>
            </tr>

            <tr>
              <td style="background:#f9fafb;padding:22px;text-align:center;">
                <p style="font-size:12px;color:#9ca3af;margin:0;">
                  © ${new Date().getFullYear()} Telsyncrypt. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

export function adminNotificationEmail(data: {
  name: string;
  email: string;
  reference: string;
  total: number;
  currency: string;
  paymentMethod: string;
}) {
  return `
  <!DOCTYPE html>
  <html>
  <body style="font-family:Arial,sans-serif;color:#1f2937;padding:20px;">
    <h2>New Telsyncrypt Request</h2>
    <p>A new encryption request has been submitted.</p>

    <table cellpadding="10" cellspacing="0"
      style="border-collapse:collapse;width:100%;max-width:500px;">
      <tr>
        <td style="background:#f3f4f6;">Reference</td>
        <td>${escapeHtml(data.reference)}</td>
      </tr>
      <tr>
        <td style="background:#f3f4f6;">Customer</td>
        <td>${escapeHtml(data.name)}</td>
      </tr>
      <tr>
        <td style="background:#f3f4f6;">Email</td>
        <td>${escapeHtml(data.email)}</td>
      </tr>
      <tr>
        <td style="background:#f3f4f6;">Total</td>
        <td>${escapeHtml(data.currency)} ${data.total.toFixed(2)}</td>
      </tr>
      <tr>
        <td style="background:#f3f4f6;">Payment Method</td>
        <td>${escapeHtml(data.paymentMethod)}</td>
      </tr>
      <tr>
        <td style="background:#f3f4f6;">Status</td>
        <td>Pending Payment</td>
      </tr>
    </table>

    <p style="margin-top:25px;color:#6b7280;">
      Please check the admin dashboard for more details.
    </p>
  </body>
  </html>
  `;
}
