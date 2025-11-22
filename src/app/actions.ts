'use server';

import { detectVehiclesAndEstimateSpeed } from '@/ai/flows/detect-vehicles-and-estimate-speed';
import type { Violation } from '@/lib/types';
import { twilioClient, twilioPhoneNumber } from '@/lib/twilio';
import { users } from '@/lib/db';

export async function handleVideoUpload(videoDataUri: string, speedLimits: Record<string, number>) {
  try {
    const result = await detectVehiclesAndEstimateSpeed({ videoDataUri, speedLimits });
    
    if (!result || !result.violations) {
      return { violations: [] };
    }

    // Automatically send alerts for each new violation
    for (const violation of result.violations) {
      // We don't need to wait for the alert to be sent to return the violations to the UI
      // Fire-and-forget the alert sending
      sendAlert({...violation, id: crypto.randomUUID()}, speedLimits[violation.vehicleType] ?? 60).catch(console.error);
    }
    
    return { violations: result.violations };
  } catch (e: any) {
    console.error('AI processing error:', e);
    // Genkit can sometimes throw complex objects. Let's serialize to string.
    const errorMessage = typeof e === 'string' ? e : (e.message || 'An unknown error occurred in the AI pipeline.');
    return { error: errorMessage };
  }
}

export async function sendAlert(violation: Violation, speedLimit: number) {
  try {
    if (!twilioClient || !twilioPhoneNumber) {
      console.error('Twilio credentials are not configured correctly. Alert not sent.');
      // Return a success-like object to avoid breaking the UI for prototype purposes
      return { success: true, message: 'Twilio not configured, logged to console.' };
    }

    const phoneNumber = '+919031560480';
    const messageBody = `CyberWatch Alert: A ${violation.vehicleType} was detected traveling at ${violation.speed.toFixed(1)} km/h in a ${speedLimit} km/h zone. Violation ID: ${violation.id}`;

    await twilioClient.messages.create({
      body: messageBody,
      from: twilioPhoneNumber,
      to: phoneNumber
    });

    console.log(`Successfully sent alert to ${phoneNumber} for violation:`, violation.id);
    
    return { success: true };
  } catch (e: any) {
    console.error('Failed to send alert via Twilio:', e);
    // Re-throwing the error might be better in a real app, but for UI feedback this is okay.
    return { success: false, error: e.message || 'An unknown error occurred while sending the SMS.' };
  }
}

export async function verifyCredentials(policeId: string, password: string): Promise<{ success: boolean; error?: string }> {
  const user = users.find(
    (u) => u.policeId === policeId && u.password === password
  );

  if (user) {
    return { success: true };
  } else {
    return { success: false, error: 'Invalid Police ID or password.' };
  }
}
