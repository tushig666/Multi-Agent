'use server';
/**
 * @fileOverview This file implements the Genkit flow for simulating multi-agent collaboration.
 *
 * - simulateAgentCollaboration - A function that triggers the AI agent collaboration simulation.
 * - SimulateAgentCollaborationInput - The input type for the simulateAgentCollaboration function.
 * - SimulateAgentCollaborationOutput - The return type for the simulateAgentCollaboration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the roles of the agents
const AGENT_ROLES = [
  'Engineer',
  'Research',
  'Designer',
  'Product Manager',
  'Security',
  'QA',
  'DevOps',
  'Strategist',
];

const agentIdEnums = AGENT_ROLES.map(role => role.toLowerCase().replace(/\s/g, '-')) as [string, ...string[]];

const AgentMessageSchema = z.object({
  senderId: z.enum(agentIdEnums).describe('The ID of the sending agent (e.g., "engineer", "research-agent").'),
  receiverId: z.enum(agentIdEnums).describe('The ID of the receiving agent (e.g., "designer", "qa-agent").'),
  content: z.string().describe('The concise content of the message, reflecting the agent\'s role and contribution.'),
  timestamp: z.number().describe('The simulated timestamp of the message in milliseconds, relative to the start of the simulation. This should be an increasing value for each subsequent message.'),
});

const SimulateAgentCollaborationInputSchema = z.object({
  taskDescription: z.string().describe('A detailed description of the task the agents need to collaborate on.'),
  numMessagesToGenerate: z.number().min(5).max(50).default(10).describe('The number of messages to generate in the simulation (between 5 and 50).'),
});
export type SimulateAgentCollaborationInput = z.infer<typeof SimulateAgentCollaborationInputSchema>;

const SimulateAgentCollaborationOutputSchema = z.object({
  messages: z.array(AgentMessageSchema).describe('A chronological sequence of simulated messages exchanged between agents.'),
});
export type SimulateAgentCollaborationOutput = z.infer<typeof SimulateAgentCollaborationOutputSchema>;

export async function simulateAgentCollaboration(input: SimulateAgentCollaborationInput): Promise<SimulateAgentCollaborationOutput> {
  return simulateAgentCollaborationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'simulateAgentCollaborationPrompt',
  input: {schema: SimulateAgentCollaborationInputSchema},
  output: {schema: SimulateAgentCollaborationOutputSchema},
  prompt: `You are a simulation engine generating a realistic sequence of messages between AI agents collaborating on a complex software development task.
The available AI agents and their unique identifiers are:
${AGENT_ROLES.map(role => `- ${role}: ${role.toLowerCase().replace(/\s/g, '-')}`).join('\n')}

The overall task they are collaborating on is: "{{{taskDescription}}}"

Generate exactly {{numMessagesToGenerate}} messages. Each message must follow these rules:
1.  **senderId**: Must be one of the agent identifiers listed above.
2.  **receiverId**: Must be one of the agent identifiers listed above, and different from the senderId.
3.  **content**: A concise message reflecting the agent's role and contributing logically to the task progression. Avoid greetings or conversational filler; focus on the core communication (e.g., "Need clarification on API spec.", "Analysis complete, recommending approach X.", "UI draft ready for review.").
4.  **timestamp**: A positive integer representing milliseconds, strictly increasing for each successive message. Start with a small value (e.g., 100) and increment by a realistic amount (e.g., 500-2000ms) for each new message.

Ensure the conversation makes sense and demonstrates a collaborative effort to complete the given task description. The agents should progressively work towards the solution.

Output the messages as a JSON array as described by the output schema:
{{{output.schema}}}
`,
});

const simulateAgentCollaborationFlow = ai.defineFlow(
  {
    name: 'simulateAgentCollaborationFlow',
    inputSchema: SimulateAgentCollaborationInputSchema,
    outputSchema: SimulateAgentCollaborationOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
