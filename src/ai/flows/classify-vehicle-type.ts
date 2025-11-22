'use server';

/**
 * @fileOverview A vehicle classification AI agent using YOLOv8.
 *
 * - classifyVehicleType - A function that handles the vehicle classification process.
 * - ClassifyVehicleTypeInput - The input type for the classifyVehicleType function.
 * - ClassifyVehicleTypeOutput - The return type for the classifyVehicleType function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyVehicleTypeInputSchema = z.object({
  videoFrameDataUri: z
    .string()
    .describe(
      "A single frame from a video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ClassifyVehicleTypeInput = z.infer<typeof ClassifyVehicleTypeInputSchema>;

const ClassifyVehicleTypeOutputSchema = z.object({
  vehicleType: z.string().describe('The type of vehicle identified in the frame.'),
  confidence: z
    .number()
    .describe('The confidence level of the vehicle type identification.'),
});
export type ClassifyVehicleTypeOutput = z.infer<typeof ClassifyVehicleTypeOutputSchema>;

export async function classifyVehicleType(
  input: ClassifyVehicleTypeInput
): Promise<ClassifyVehicleTypeOutput> {
  return classifyVehicleTypeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'classifyVehicleTypePrompt',
  input: {schema: ClassifyVehicleTypeInputSchema},
  output: {schema: ClassifyVehicleTypeOutputSchema},
  prompt: `You are an expert in vehicle recognition using image analysis.

You will analyze the provided image frame and identify the type of vehicle present in the image. Respond with the vehicle type and a confidence level for your identification.

Analyze the following image frame and classify the vehicle type:

{{media url=videoFrameDataUri}}

Respond in JSON format with the vehicle type and confidence level.
`,
});

const classifyVehicleTypeFlow = ai.defineFlow(
  {
    name: 'classifyVehicleTypeFlow',
    inputSchema: ClassifyVehicleTypeInputSchema,
    outputSchema: ClassifyVehicleTypeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
