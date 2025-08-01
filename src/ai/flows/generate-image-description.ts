'use server';

/**
 * @fileOverview AI-powered image description generator.
 *
 * - generateImageDescription - A function that generates a description for an image.
 * - GenerateImageDescriptionInput - The input type for the generateImageDescription function.
 * - GenerateImageDescriptionOutput - The return type for the generateImageDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImageDescriptionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo to be described, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateImageDescriptionInput = z.infer<typeof GenerateImageDescriptionInputSchema>;

const GenerateImageDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated description of the image.'),
  shouldAddDescription: z
    .boolean()
    .describe(
      'Whether or not the description should be added to the image in the gallery.'
    ),
});
export type GenerateImageDescriptionOutput = z.infer<typeof GenerateImageDescriptionOutputSchema>;

export async function generateImageDescription(
  input: GenerateImageDescriptionInput
): Promise<GenerateImageDescriptionOutput> {
  return generateImageDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateImageDescriptionPrompt',
  input: {schema: GenerateImageDescriptionInputSchema},
  output: {schema: GenerateImageDescriptionOutputSchema},
  prompt: `You are a creative assistant helping users generate engaging descriptions for images in their personal gallery.

  Analyze the image provided and generate a concise and captivating description.
  The description should enhance the image's appeal and provide context for viewers.

  Also determine, based on the content of the image, whether a description would improve the image in the gallery.

  If the image is abstract, or artistic, or would otherwise benefit from the addition of a description, set the output field shouldAddDescription to true.

  Image: {{media url=photoDataUri}}
  `,
});

const generateImageDescriptionFlow = ai.defineFlow(
  {
    name: 'generateImageDescriptionFlow',
    inputSchema: GenerateImageDescriptionInputSchema,
    outputSchema: GenerateImageDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
