import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function generateNarrationPrompt(
  bookTitle: string,
  passage: string,
  childAge: number
): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-3-haiku-20240307",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a Charlotte Mason homeschool assistant. Generate 3-5 narration questions for a ${childAge}-year-old child who just read the following passage from "${bookTitle}".

The questions should:
- Start simple (recall) and progress to deeper thinking
- Be age-appropriate
- Encourage the child to retell in their own words
- Include at least one question about their favorite part or what they found interesting

Passage:
${passage}

Provide the questions in a numbered list format.`,
      },
    ],
  });

  const content = message.content[0];
  return content.type === "text" ? content.text : "";
}

export async function generateCopyworkPassage(
  topic: string,
  difficulty: "easy" | "medium" | "hard",
  style: "poetry" | "prose" | "scripture" | "historical"
): Promise<{ passage: string; source: string }> {
  const lengthGuide = {
    easy: "1-2 short sentences (20-40 words)",
    medium: "2-3 sentences (40-60 words)",
    hard: "3-4 sentences or a short stanza (60-100 words)",
  };

  const message = await anthropic.messages.create({
    model: "claude-3-haiku-20240307",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `Generate a copywork passage for a Charlotte Mason homeschool student.

Topic/Theme: ${topic}
Style: ${style}
Length: ${lengthGuide[difficulty]}

Requirements:
- Use beautiful, elevated language appropriate for copywork
- Include proper punctuation and capitalization for the student to practice
- For poetry, maintain line breaks
- Choose or create content that is edifying and inspiring

Respond in JSON format:
{
  "passage": "The actual passage text",
  "source": "Attribution (author, book title, or 'Traditional' if folk wisdom)"
}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type === "text") {
    try {
      return JSON.parse(content.text);
    } catch {
      return { passage: content.text, source: "Generated" };
    }
  }
  return { passage: "", source: "" };
}
