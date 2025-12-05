import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_13fwD7JE_7Xb8dfe6T6KFgf5Z7TjETSQB');

export async function sendAgencyApprovalEmail(
  email: string,
  agencyName: string,
  password: string
) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@zalnex.me',
      to: email,
      subject: 'Your Agency Account Has Been Approved',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb;">Congratulations, ${agencyName}!</h2>
          <p>Your agency registration has been approved. You can now access your agency dashboard.</p>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Your Login Credentials:</h3>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
          </div>
          
          <p style="color: #64748b; font-size: 14px;">
            <strong>Important:</strong> Please change your password after your first login for security purposes.
          </p>
          
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" 
             style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
            Login to Dashboard
          </a>
          
          <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
            If you have any questions, please contact our support team.
          </p>
        </div>
      `,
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
      from: 'onboarding@zalnex.me',
      to: email,
      subject: `Welcome to ${agencyName} - Your ${roleDisplayName} Account`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb;">Welcome, ${name}!</h2>
          <p>You have been added as a <strong>${roleDisplayName}</strong> to <strong>${agencyName}</strong>.</p>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Your Login Credentials:</h3>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
          </div>
          
          <p style="color: #64748b; font-size: 14px;">
            <strong>Important:</strong> Please change your password after your first login for security purposes.
          </p>
          
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" 
             style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
            Login to Dashboard
          </a>
          
          <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
            If you have any questions, please contact your agency administrator.
          </p>
        </div>
      `,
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
