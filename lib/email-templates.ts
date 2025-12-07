// Email Template Utility - Matches App Theme
// Primary: #2563eb, Dark: #1e40af, Light: #e0f2fe

const APP_NAME = 'RentHub';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

// Base email wrapper with consistent styling
function emailWrapper(content: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${APP_NAME}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f0f9ff; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background: linear-gradient(180deg, #e0f2fe 0%, #f0f9ff 100%);">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="margin: 0 auto; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 32px 40px; text-align: center;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="text-align: center;">
                    <!-- Logo/Brand -->
                    <div style="display: inline-block; background-color: rgba(255,255,255,0.15); border-radius: 12px; padding: 12px 24px; margin-bottom: 8px;">
                      <span style="font-size: 28px; font-weight: 700; color: #ffffff; letter-spacing: -0.5px;">🏠 ${APP_NAME}</span>
                    </div>
                    <p style="color: rgba(255,255,255,0.85); font-size: 14px; margin: 8px 0 0 0;">Your Trusted Property Management Platform</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              ${content}
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 24px 40px; border-top: 1px solid #e2e8f0;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="text-align: center;">
                    <p style="color: #64748b; font-size: 13px; margin: 0 0 12px 0;">
                      Need help? Contact our support team at 
                      <a href="mailto:support@renthub.com" style="color: #2563eb; text-decoration: none;">support@renthub.com</a>
                    </p>
                    <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                      © ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        
        <!-- Bottom spacer -->
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="margin: 0 auto;">
          <tr>
            <td style="padding: 20px; text-align: center;">
              <p style="color: #64748b; font-size: 11px; margin: 0;">
                This email was sent by ${APP_NAME}. Please do not reply to this email.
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

// Primary action button
function primaryButton(text: string, href: string): string {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 24px auto;">
      <tr>
        <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); border-radius: 8px; box-shadow: 0 4px 14px 0 rgba(37, 99, 235, 0.4);">
          <a href="${href}" target="_blank" style="display: inline-block; padding: 14px 32px; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px;">
            ${text}
          </a>
        </td>
      </tr>
    </table>
  `;
}

// Info box for credentials
function credentialsBox(email: string, password: string): string {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%); border-radius: 12px; margin: 24px 0; border: 1px solid #bfdbfe;">
      <tr>
        <td style="padding: 24px;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
              <td style="padding-bottom: 16px; border-bottom: 1px dashed #bfdbfe;">
                <p style="color: #1e40af; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 4px 0;">🔐 Your Login Credentials</p>
              </td>
            </tr>
            <tr>
              <td style="padding-top: 16px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #64748b; font-size: 13px;">Email Address</span><br>
                      <span style="color: #0f172a; font-size: 16px; font-weight: 600;">${email}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #64748b; font-size: 13px;">Password</span><br>
                      <code style="display: inline-block; background-color: #ffffff; color: #0f172a; font-size: 18px; font-weight: 700; padding: 8px 16px; border-radius: 6px; border: 1px solid #e2e8f0; font-family: 'Courier New', monospace; letter-spacing: 1px;">${password}</code>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
}

// Warning/Security notice box
function securityNotice(): string {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #fef3c7; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
      <tr>
        <td style="padding: 16px 20px;">
          <p style="color: #92400e; font-size: 14px; margin: 0;">
            <strong>⚠️ Security Notice:</strong> Please change your password immediately after your first login for security purposes.
          </p>
        </td>
      </tr>
    </table>
  `;
}

// Success checkmark icon
function successIcon(): string {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto 24px auto;">
      <tr>
        <td style="width: 64px; height: 64px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 50%; text-align: center; vertical-align: middle;">
          <span style="font-size: 32px; color: #ffffff;">✓</span>
        </td>
      </tr>
    </table>
  `;
}

// Key icon for password
function keyIcon(): string {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto 24px auto;">
      <tr>
        <td style="width: 64px; height: 64px; background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); border-radius: 50%; text-align: center; vertical-align: middle;">
          <span style="font-size: 28px; color: #ffffff;">🔑</span>
        </td>
      </tr>
    </table>
  `;
}

// ============================================
// Email Templates
// ============================================

export function passwordResetEmail(userName: string, newPassword: string): string {
  const content = `
    <div style="text-align: center;">
      ${keyIcon()}
      <h1 style="color: #0f172a; font-size: 24px; font-weight: 700; margin: 0 0 8px 0;">Password Reset Successful</h1>
      <p style="color: #64748b; font-size: 16px; margin: 0 0 24px 0;">Your password has been reset successfully</p>
    </div>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      Hello <strong>${userName}</strong>,
    </p>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      Your password has been reset as requested. Below are your new login credentials:
    </p>
    
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%); border-radius: 12px; margin: 24px 0; border: 1px solid #bfdbfe;">
      <tr>
        <td style="padding: 24px; text-align: center;">
          <p style="color: #64748b; font-size: 13px; margin: 0 0 8px 0;">Your New Password</p>
          <code style="display: inline-block; background-color: #ffffff; color: #0f172a; font-size: 22px; font-weight: 700; padding: 12px 24px; border-radius: 8px; border: 2px solid #2563eb; font-family: 'Courier New', monospace; letter-spacing: 2px;">${newPassword}</code>
        </td>
      </tr>
    </table>
    
    ${securityNotice()}
    
    ${primaryButton('Login to Your Account', `${APP_URL}/login`)}
    
    <p style="color: #64748b; font-size: 14px; line-height: 1.6; text-align: center;">
      If you didn't request this password reset, please contact our support team immediately.
    </p>
  `;
  
  return emailWrapper(content);
}

export function agencyApprovalEmail(agencyName: string, email: string, password: string): string {
  const content = `
    <div style="text-align: center;">
      ${successIcon()}
      <h1 style="color: #0f172a; font-size: 24px; font-weight: 700; margin: 0 0 8px 0;">🎉 Congratulations!</h1>
      <p style="color: #64748b; font-size: 16px; margin: 0 0 24px 0;">Your agency has been approved</p>
    </div>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      Hello <strong>${agencyName}</strong>,
    </p>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      Great news! Your agency registration has been reviewed and <span style="color: #10b981; font-weight: 600;">approved</span>. 
      You can now access your agency dashboard and start managing your properties.
    </p>
    
    ${credentialsBox(email, password)}
    
    ${securityNotice()}
    
    <div style="text-align: center;">
      <p style="color: #1a1a1a; font-size: 16px; margin-bottom: 8px;">Ready to get started?</p>
    </div>
    
    ${primaryButton('Access Your Dashboard', `${APP_URL}/login`)}
    
    <!-- Features highlight -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 24px;">
      <tr>
        <td style="text-align: center;">
          <p style="color: #64748b; font-size: 14px; margin-bottom: 16px;">What you can do now:</p>
        </td>
      </tr>
      <tr>
        <td>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
              <td width="33%" style="text-align: center; padding: 12px;">
                <div style="font-size: 24px; margin-bottom: 8px;">🏠</div>
                <p style="color: #0f172a; font-size: 13px; font-weight: 600; margin: 0;">List Properties</p>
              </td>
              <td width="33%" style="text-align: center; padding: 12px;">
                <div style="font-size: 24px; margin-bottom: 8px;">👥</div>
                <p style="color: #0f172a; font-size: 13px; font-weight: 600; margin: 0;">Manage Team</p>
              </td>
              <td width="33%" style="text-align: center; padding: 12px;">
                <div style="font-size: 24px; margin-bottom: 8px;">📊</div>
                <p style="color: #0f172a; font-size: 13px; font-weight: 600; margin: 0;">View Analytics</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
  
  return emailWrapper(content);
}

export function roleCreationEmail(
  name: string, 
  email: string, 
  role: string, 
  agencyName: string, 
  password: string
): string {
  const roleDisplayName = {
    MANAGER: 'Property Manager',
    INSPECTOR: 'Inspector',
    ADMIN: 'Agency Admin',
  }[role] || role;
  
  const roleIcon = {
    MANAGER: '🏢',
    INSPECTOR: '🔍',
    ADMIN: '⚙️',
  }[role] || '👤';
  
  const roleColor = {
    MANAGER: '#2563eb',
    INSPECTOR: '#7c3aed',
    ADMIN: '#dc2626',
  }[role] || '#2563eb';
  
  const content = `
    <div style="text-align: center;">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto 24px auto;">
        <tr>
          <td style="width: 64px; height: 64px; background: linear-gradient(135deg, ${roleColor} 0%, ${roleColor}dd 100%); border-radius: 50%; text-align: center; vertical-align: middle;">
            <span style="font-size: 28px; color: #ffffff;">${roleIcon}</span>
          </td>
        </tr>
      </table>
      <h1 style="color: #0f172a; font-size: 24px; font-weight: 700; margin: 0 0 8px 0;">Welcome to the Team!</h1>
      <p style="color: #64748b; font-size: 16px; margin: 0 0 24px 0;">You've been added as a ${roleDisplayName}</p>
    </div>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      Hello <strong>${name}</strong>,
    </p>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      You have been added as a <strong style="color: ${roleColor};">${roleDisplayName}</strong> 
      at <strong>${agencyName}</strong>. You now have access to the platform to perform your duties.
    </p>
    
    <!-- Role badge -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 20px auto;">
      <tr>
        <td style="background-color: ${roleColor}15; border: 1px solid ${roleColor}40; border-radius: 24px; padding: 8px 20px;">
          <span style="color: ${roleColor}; font-weight: 600; font-size: 14px;">${roleIcon} ${roleDisplayName} at ${agencyName}</span>
        </td>
      </tr>
    </table>
    
    ${credentialsBox(email, password)}
    
    ${securityNotice()}
    
    ${primaryButton('Login to Your Account', `${APP_URL}/login`)}
    
    <p style="color: #64748b; font-size: 14px; line-height: 1.6; text-align: center;">
      If you have any questions, please contact your agency administrator.
    </p>
  `;
  
  return emailWrapper(content);
}

export function welcomeEmail(userName: string): string {
  const content = `
    <div style="text-align: center;">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto 24px auto;">
        <tr>
          <td style="width: 64px; height: 64px; background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); border-radius: 50%; text-align: center; vertical-align: middle;">
            <span style="font-size: 28px; color: #ffffff;">👋</span>
          </td>
        </tr>
      </table>
      <h1 style="color: #0f172a; font-size: 24px; font-weight: 700; margin: 0 0 8px 0;">Welcome to ${APP_NAME}!</h1>
      <p style="color: #64748b; font-size: 16px; margin: 0 0 24px 0;">We're excited to have you on board</p>
    </div>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      Hello <strong>${userName}</strong>,
    </p>
    
    <p style="color: #1a1a1a; font-size: 16px; line-height: 1.6;">
      Thank you for joining ${APP_NAME}! Your account has been successfully created. 
      You can now browse properties, save your favorites, and connect with property managers.
    </p>
    
    ${primaryButton('Start Exploring', `${APP_URL}/properties`)}
    
    <!-- Features -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 24px;">
      <tr>
        <td style="text-align: center;">
          <p style="color: #64748b; font-size: 14px; margin-bottom: 16px;">Here's what you can do:</p>
        </td>
      </tr>
      <tr>
        <td>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
              <td width="33%" style="text-align: center; padding: 12px;">
                <div style="font-size: 24px; margin-bottom: 8px;">🔍</div>
                <p style="color: #0f172a; font-size: 13px; font-weight: 600; margin: 0;">Search Properties</p>
              </td>
              <td width="33%" style="text-align: center; padding: 12px;">
                <div style="font-size: 24px; margin-bottom: 8px;">❤️</div>
                <p style="color: #0f172a; font-size: 13px; font-weight: 600; margin: 0;">Save Favorites</p>
              </td>
              <td width="33%" style="text-align: center; padding: 12px;">
                <div style="font-size: 24px; margin-bottom: 8px;">📱</div>
                <p style="color: #0f172a; font-size: 13px; font-weight: 600; margin: 0;">Contact Managers</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
  
  return emailWrapper(content);
}



