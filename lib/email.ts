import { Resend } from 'resend';
import { agencyApprovalEmail, roleCreationEmail } from './email-templates';

const resend = new Resend(process.env.RESEND_API_KEY || 're_13fwD7JE_7Xb8dfe6T6KFgf5Z7TjETSQB');

export async function sendAgencyApprovalEmail(
  email: string,
  agencyName: string,
  password: string
) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'RentHub <onboarding@zalnex.me>',
      to: email,
      subject: '🎉 Your Agency Account Has Been Approved - RentHub',
      html: agencyApprovalEmail(agencyName, email, password),
    });

    if (error) {
      console.error('Error sending email:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Failed to send approval email:', error);
    throw error;
  }
}

export async function sendRoleCreationEmail(
  email: string,
  name: string,
  role: string,
  agencyName: string,
  password: string
) {
  try {
    const roleDisplayName = {
      MANAGER: 'Property Manager',
      INSPECTOR: 'Inspector',
      ADMIN: 'Agency Admin',
    }[role] || role;

    const { data, error } = await resend.emails.send({
      from: 'RentHub <onboarding@zalnex.me>',
      to: email,
      subject: `👋 Welcome to ${agencyName} - Your ${roleDisplayName} Account`,
      html: roleCreationEmail(name, email, role, agencyName, password),
    });

    if (error) {
      console.error('Error sending email:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Failed to send role creation email:', error);
    throw error;
  }
}
