// Helper function to log activities
export async function logActivity(data: {
  type: string;
  description: string;
  userId?: string;
  agencyId?: string;
  managerId?: string;
  inspectorId?: string;
  metadata?: any;
}) {
  try {
    const response = await fetch('/api/activities', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      console.error('Failed to log activity:', await response.text());
    }
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw - activity logging should not break the main flow
  }
}


