'use server';

/**
 * @fileOverview This flow checks if a vehicle's speed exceeds a configured limit.
 *
 * - checkSpeedLimit - Checks if the speed exceeds the limit.
 * - CheckSpeedLimitInput - The input type for the checkSpeedLimit function.
 * - CheckSpeedLimitOutput - The return type for the checkSpeedLimit function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckSpeedLimitInputSchema = z.object({
  speed: z.number().describe('The speed of the vehicle in km/h.'),
  speedLimit: z.number().describe('The configured speed limit in km/h.'),
  vehicleType: z.string().describe('The type of the vehicle (e.g., car, truck, motorcycle).'),
});
export type CheckSpeedLimitInput = z.infer<typeof CheckSpeedLimitInputSchema>;

const CheckSpeedLimitOutputSchema = z.object({
  isViolation: z.boolean().describe('Whether the vehicle exceeded the speed limit.'),
  violationMessage: z.string().optional().describe('A message describing the violation, if any.'),
});
export type CheckSpeedLimitOutput = z.infer<typeof CheckSpeedLimitOutputSchema>;

export async function checkSpeedLimit(input: CheckSpeedLimitInput): Promise<CheckSpeedLimitOutput> {
  return checkSpeedLimitFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkSpeedLimitPrompt',
  input: {schema: CheckSpeedLimitInputSchema},
  output: {schema: CheckSpeedLimitOutputSchema},
  prompt: `You are an AI assistant helping to determine if a vehicle has violated a speed limit.

The vehicle type is {{{vehicleType}}}.
The vehicle's speed is {{{speed}}} km/h.
The speed limit is {{{speedLimit}}} km/h.

Determine if the vehicle's speed exceeds the speed limit. If it does, set isViolation to true and provide a violation message. If not, set isViolation to false.
`,
});

const checkSpeedLimitFlow = ai.defineFlow(
  {
    name: 'checkSpeedLimitFlow',
    inputSchema: CheckSpeedLimitInputSchema,
    outputSchema: CheckSpeedLimitOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
