'use server';
/**
 * @fileOverview Detects vehicles from video frames and estimates their speed.
 *
 * - detectVehiclesAndEstimateSpeed - A function that handles the vehicle detection and speed estimation process.
 * - DetectVehiclesAndEstimateSpeedInput - The input type for the detectVehiclesAndEstimateSpeed function.
 * - DetectVehiclesAndEstimateSpeedOutput - The return type for the detectVehiclesAndEstimateSpeed function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectVehiclesAndEstimateSpeedInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video of traffic, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
  speedLimits: z.record(z.number()).describe('A map of vehicle types to their respective speed limits in km/h.'),
});
export type DetectVehiclesAndEstimateSpeedInput = z.infer<typeof DetectVehiclesAndEstimateSpeedInputSchema>;

const DetectVehiclesAndEstimateSpeedOutputSchema = z.object({
  violations: z.array(
    z.object({
      vehicleType: z.string().describe('The type of vehicle detected.'),
      speed: z.number().describe('The estimated speed of the vehicle in km/h.'),
      timestamp: z.string().describe('The timestamp of the violation.'),
      videoClip: z.string().describe("A short video clip of the violation, as a data URI."),
    })
  ).describe('A list of detected traffic violations.'),
});
export type DetectVehiclesAndEstimateSpeedOutput = z.infer<typeof DetectVehiclesAndEstimateSpeedOutputSchema>;

export async function detectVehiclesAndEstimateSpeed(input: DetectVehiclesAndEstimateSpeedInput): Promise<DetectVehiclesAndEstimateSpeedOutput> {
  return detectVehiclesAndEstimateSpeedFlow(input);
}

const detectVehiclesAndEstimateSpeedPrompt = ai.definePrompt({
  name: 'detectVehiclesAndEstimateSpeedPrompt',
  input: {schema: DetectVehiclesAndEstimateSpeedInputSchema},
  output: {schema: DetectVehiclesAndEstimateSpeedOutputSchema},
  prompt: `You are an AI traffic enforcement system. You will analyze the video provided and identify any vehicles exceeding their respective speed limits.

Analyze the provided video for traffic violations. Detect vehicles, estimate their speed, and identify the vehicle type. Set the timestamp for each violation to the current time. The vehicle type is a critical piece of information and must be included in the output.

Video: {{media url=videoDataUri}}

Speed Limits (km/h):
{{#each speedLimits}}
- {{@key}}: {{this}}
{{/each}}

Only report a violation if the vehicle's speed exceeds its designated speed limit. If a vehicle type is not in the list, assume a default speed limit of 60 km/h.

Output a JSON array of violations, including vehicle type, speed, timestamp, and a short video clip of the violation.
`,
});

const detectVehiclesAndEstimateSpeedFlow = ai.defineFlow(
  {
    name: 'detectVehiclesAndEstimateSpeedFlow',
    inputSchema: DetectVehiclesAndEstimateSpeedInputSchema,
    outputSchema: DetectVehiclesAndEstimateSpeedOutputSchema,
  },
  async input => {
    const {output} = await detectVehiclesAndEstimateSpeedPrompt(input);
    if (output && output.violations) {
      output.violations.forEach(v => {
        if (!v.timestamp) {
          v.timestamp = new Date().toISOString();
        }
      });
    }
    return output!;
  }
);
