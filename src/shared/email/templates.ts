import type { PasswordResetEmailParams } from './email-service.js';

export const passwordResetSubject = 'Restablece tu contraseña — Finanzapp';

export const passwordResetText = (p: PasswordResetEmailParams): string => `
Hola ${p.name},

Recibimos una solicitud para restablecer la contraseña de tu cuenta en Finanzapp.

Abre el siguiente enlace para crear una nueva contraseña (válido por ${p.expiresInMinutes} minutos):

${p.resetUrl}

Si tú no solicitaste este cambio, ignora este correo. Tu contraseña actual seguirá funcionando.

— El equipo de Finanzapp
`.trim();

export const passwordResetHtml = (p: PasswordResetEmailParams): string => `
<!doctype html>
<html lang="es">
<body style="margin:0;padding:0;background:#f1eefa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0e0b1f;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f1eefa;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="520" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 28px rgba(61,52,139,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#3d348b 0%,#7678ed 50%,#f7b801 100%);padding:32px 32px 28px;color:#ffffff;">
              <div style="font-size:14px;letter-spacing:0.04em;opacity:0.85;text-transform:uppercase;">Finanzapp</div>
              <div style="font-size:26px;font-weight:600;margin-top:6px;line-height:1.2;">Restablece tu contraseña</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.55;">Hola ${p.name},</p>
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d348b;">
                Recibimos una solicitud para restablecer la contraseña de tu cuenta.
                Haz click en el botón para crear una nueva. Este enlace caduca en
                <strong>${p.expiresInMinutes} minutos</strong>.
              </p>
              <p style="margin:28px 0;text-align:center;">
                <a href="${p.resetUrl}"
                   style="display:inline-block;background:#3d348b;color:#ffffff;text-decoration:none;
                          padding:14px 28px;border-radius:10px;font-weight:600;font-size:15px;">
                  Restablecer contraseña
                </a>
              </p>
              <p style="margin:0 0 8px;font-size:13px;color:#6f6884;">O copia y pega este enlace:</p>
              <p style="margin:0 0 24px;font-size:12px;word-break:break-all;color:#3d348b;">
                <a href="${p.resetUrl}" style="color:#3d348b;">${p.resetUrl}</a>
              </p>
              <hr style="border:none;border-top:1px solid #e8e4f5;margin:24px 0;" />
              <p style="margin:0;font-size:13px;color:#6f6884;line-height:1.6;">
                Si tú no solicitaste este cambio, puedes ignorar este correo.
                Tu contraseña actual seguirá funcionando.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background:#faf8ff;color:#6f6884;font-size:12px;text-align:center;">
              © ${new Date().getFullYear()} Finanzapp · Finanzas personales
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim();
