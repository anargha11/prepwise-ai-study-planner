import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { subject, topics, examDate } = await req.json();

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: `
Create a study plan for:

Subject: ${subject}
Topics: ${topics}
Exam Date: ${examDate}
`,
        },
      ],
    });

    return Response.json({
      plan: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        plan: "Error generating study plan.",
      },
      { status: 500 }
    );
  }
}