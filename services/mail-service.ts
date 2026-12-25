// services/mail-service.ts
import { escapeHtml } from "@/lib/escape";
import { transporter, getMailSender } from "@/lib/mail";
import { RESET_MINUTES } from "@/lib/password-reset";
import { getSiteUrl } from "@/lib/site-url";

const FROM_EMAIL = getMailSender();

/** Inbound contact notifications (defaults to official CREDDA inbox) */
const CONTACT_TO_EMAIL =
  process.env.CONTACT_TO_EMAIL || "creddaulpgl08@gmail.com";

/**
 * Send an email to admin when a new registration request is submitted
 */
export async function sendNewRequestAlert(userName: string, userEmail: string) {
  try {
    await transporter.sendMail({
      from: `CREDDA-ULPGL <${FROM_EMAIL}>`,
      to: FROM_EMAIL,
      subject: "🔔 Nouvelle demande d'inscription - CREDDA",
      html: `
        <div style="font-family: serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
          <h1 style="border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; color: #1e3a8a;">CREDDA-ULPGL</h1>
          <p style="font-size: 16px; line-height: 1.6;">Une nouvelle demande d'inscription a été soumise sur la plateforme.</p>
          <div style="background-color: #f8fafc; padding: 20px; border-left: 4px solid #1e3a8a;">
            <p><strong>Utilisateur :</strong> ${escapeHtml(userName)}</p>
            <p><strong>Email :</strong> ${escapeHtml(userEmail)}</p>
            <p><strong>Date :</strong> ${new Date().toLocaleString('fr-FR')}</p>
          </div>
          <p style="margin-top: 30px;">
            <a href="${process.env.NEXTAUTH_URL}/fr/admin/users" style="background-color: #1e3a8a; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; display: inline-block;">
              Gérer les demandes sur l'Admin
            </a>
          </p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending registration alert:", error);
    return { success: false, error };
  }
}

/**
 * Send notification to user when their account is approved
 */
export async function sendApprovalNotification(userEmail: string, userName: string) {
  try {
    await transporter.sendMail({
      from: `CREDDA-ULPGL <${FROM_EMAIL}>`,
      to: userEmail,
      subject: "✅ Votre compte CREDDA-ULPGL a été approuvé",
      html: `
        <div style="font-family: serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
          <h1 style="border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; color: #1e3a8a;">Félicitations, ${escapeHtml(userName)} !</h1>
          <p style="font-size: 16px; line-height: 1.6;">Nous avons le plaisir de vous informer que votre accès à la plateforme CREDDA-ULPGL a été approuvé.</p>
          <p style="font-size: 16px; line-height: 1.6;">Vous pouvez désormais vous connecter pour accéder aux ressources de recherche et gérer votre profil.</p>
          <p style="margin-top: 30px;">
            <a href="${process.env.NEXTAUTH_URL}/fr/login" style="background-color: #1e3a8a; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; display: inline-block;">
              Se connecter au portail
            </a>
          </p>
          <p style="font-size: 12px; color: #64748b; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
            Cordialement,<br>L'équipe technique CREDDA-ULPGL
          </p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending approval notification:", error);
    return { success: false, error };
  }
}

/**
 * Send notification to user when their account is rejected
 */
export async function sendRejectionNotification(userEmail: string, userName: string) {
  try {
    await transporter.sendMail({
      from: `CREDDA-ULPGL <${FROM_EMAIL}>`,
      to: userEmail,
      subject: "ℹ️ Concernant votre demande d'inscription - CREDDA",
      html: `
        <div style="font-family: serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
          <h1 style="border-bottom: 2px solid #ef4444; padding-bottom: 10px; color: #ef4444;">CREDDA-ULPGL</h1>
          <p style="font-size: 16px; line-height: 1.6;">Bonjour ${escapeHtml(userName)},</p>
          <p style="font-size: 16px; line-height: 1.6;">Après examen de votre demande d'inscription, nous avons le regret de vous informer que nous ne pouvons y donner suite pour le moment.</p>
          <p style="font-size: 16px; line-height: 1.6;">Si vous pensez qu'il s'agit d'une erreur ou si vous souhaitez soumettre de nouvelles informations, n'hésitez pas à nous contacter.</p>
          <p style="font-size: 12px; color: #64748b; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
            L'équipe CREDDA-ULPGL
          </p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending rejection notification:", error);
    return { success: false, error };
  }
}

/**
 * Notification for contact message
 */
export async function sendContactNotification(senderName: string, senderEmail: string, message: string) {
  try {
     // Notify Admin
     await transporter.sendMail({
        from: `Nouveau Message <${FROM_EMAIL}>`,
        to: CONTACT_TO_EMAIL,
        subject: `📬 Nouveau message de ${senderName}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; color: #334155;">
            <p>Vous avez reçu un nouveau message via le formulaire de contact.</p>
            <div style="background-color: #f1f5f9; padding: 20px; border-radius: 8px;">
               <p><strong>Nom:</strong> ${escapeHtml(senderName)}</p>
               <p><strong>Email:</strong> ${escapeHtml(senderEmail)}</p>
               <p><strong>Message:</strong></p>
               <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
            </div>
          </div>
        `
     });
     return { success: true };
  } catch (error) {
    console.error("Error sending contact notification:", error);
    return { success: false, error };
  }
}

/**
 * Send notification for a reply to a contact message
 */
export async function sendReplyNotification(
  userEmail: string, 
  userName: string, 
  originalSubject: string, 
  replyText: string,
  originalMessage: string
) {
  try {
    await transporter.sendMail({
      from: `CREDDA-ULPGL <${FROM_EMAIL}>`,
      to: userEmail,
      subject: `RE: ${originalSubject}`,
      html: `
        <div style="font-family: serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
          <h1 style="border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; color: #1e3a8a;">CREDDA-ULPGL</h1>
          <p style="font-size: 16px; line-height: 1.6;">Bonjour ${escapeHtml(userName)},</p>
          <p style="font-size: 16px; line-height: 1.6;">Nous avons bien reçu votre message et voici notre réponse :</p>
          
          <div style="background-color: #f8fafc; padding: 25px; border-left: 4px solid #1e3a8a; margin: 20px 0; font-style: italic;">
            ${escapeHtml(replyText).replace(/\n/g, '<br/>')}
          </div>
          
          <p style="font-size: 14px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 30px;">
            <strong>Rappel de votre message :</strong><br/>
            "${escapeHtml(originalMessage.substring(0, 150))}${originalMessage.length > 150 ? '...' : ''}"
          </p>
          
          <p style="font-size: 12px; color: #94a3b8; margin-top: 40px;">
            Cordialement,<br/>L'équipe du CREDDA-ULPGL
          </p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending reply notification:", error);
    return { success: false, error };
  }
}

/** Gabarit simple : un message, un bouton, et l'adresse en clair pour les messageries sans bouton. */
async function sendLinkMail(to: string, subject: string, paragraphs: string[], button: string, link: string, note: string) {
  try {
    await transporter.sendMail({
      from: `CREDDA-ULPGL <${FROM_EMAIL}>`,
      to,
      subject,
      text: [...paragraphs, `${button} : ${link}`, note].join("\n\n"),
      html: `
        <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #0f172a; font-size: 16px; line-height: 1.6;">
          <p style="border-bottom: 2px solid #166534; padding-bottom: 10px; color: #166534; font-size: 22px; font-weight: bold;">CREDDA-ULPGL</p>
          ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          <p style="margin: 28px 0;">
            <a href="${escapeHtml(link)}" style="background-color: #166534; color: #ffffff; padding: 14px 26px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">${escapeHtml(button)}</a>
          </p>
          <p style="font-size: 13px; color: #475569; word-break: break-all;">${escapeHtml(link)}</p>
          <p style="font-size: 14px; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 16px;">${escapeHtml(note)}</p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending link email:", error);
    return { success: false, error };
  }
}

const RESET_TEXT = {
  fr: {
    subject: "Choisir un nouveau mot de passe - CREDDA",
    hello: "Bonjour",
    text: `Vous avez demandé un nouveau mot de passe pour votre compte CREDDA. Ce lien est valable ${RESET_MINUTES} minutes et ne sert qu'une fois.`,
    button: "Choisir un nouveau mot de passe",
    note: "Vous n'avez rien demandé ? Ignorez ce message : votre mot de passe ne change pas.",
  },
  en: {
    subject: "Choose a new password - CREDDA",
    hello: "Hello",
    text: `You asked for a new password for your CREDDA account. This link is valid for ${RESET_MINUTES} minutes and works only once.`,
    button: "Choose a new password",
    note: "Didn't ask for this? Ignore this message: your password stays the same.",
  },
  sw: {
    subject: "Chagua nenosiri jipya - CREDDA",
    hello: "Habari",
    text: `Umeomba nenosiri jipya la akaunti yako ya CREDDA. Kiungo hiki kinafanya kazi kwa dakika ${RESET_MINUTES} na mara moja tu.`,
    button: "Chagua nenosiri jipya",
    note: "Hukuomba? Puuza ujumbe huu: nenosiri lako halibadiliki.",
  },
};

/** Lien « mot de passe oublié », dans la langue de la page. */
export async function sendPasswordResetLink(to: string, name: string | null, link: string, locale: "fr" | "en" | "sw") {
  const m = RESET_TEXT[locale];
  return sendLinkMail(to, m.subject, [`${m.hello}${name ? ` ${name}` : ""},`, m.text], m.button, link, m.note);
}

/** Une demande d'accès a été faite avec une adresse qui a déjà un compte : seule cette personne l'apprend. */
export async function sendExistingAccountNotice(to: string, name: string | null) {
  return sendLinkMail(
    to,
    "Vous avez déjà un compte CREDDA",
    [`Bonjour${name ? ` ${name}` : ""},`, "Une demande d'accès vient d'être faite avec votre adresse, mais vous avez déjà un compte ou une demande en cours. Rien n'a été modifié."],
    "Aller à la connexion",
    `${getSiteUrl()}/fr/login`,
    "Mot de passe oublié ? Vous pouvez en choisir un nouveau depuis la page de connexion."
  );
}
