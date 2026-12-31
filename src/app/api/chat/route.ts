
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    let message = "";
    let pdfFile: File | null = null;

    const contentType = request.headers.get("content-type") || "";

    // Read the student's message and optional PDF
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      message = String(formData.get("message") || "");

      const uploadedFile = formData.get("file");

      if (uploadedFile instanceof File) {
        pdfFile = uploadedFile;
      }
    } else {
      const body = await request.json();
      message = body.message || "";
    }

    if (!message.trim()) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    // Validate uploaded PDF
    if (pdfFile) {
      if (pdfFile.type !== "application/pdf") {
        return NextResponse.json(
          { error: "Please upload a PDF file." },
          { status: 400 }
        );
      }

      if (pdfFile.size > 15 * 1024 * 1024) {
        return NextResponse.json(
          { error: "PDF must be smaller than 15 MB." },
          { status: 400 }
        );
      }
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    let contents;

    if (pdfFile) {
      // PDF-based AI chat
      const buffer = Buffer.from(await pdfFile.arrayBuffer());
      const base64 = buffer.toString("base64");

      contents = [
        {
          inlineData: {
            mimeType: "application/pdf",
            data: base64,
          },
        },
        {
          text: `You are CampusVault AI, a helpful academic study assistant.

Answer the student's question using the uploaded PDF.

Instructions:
- Give clear and accurate answers.
- Explain difficult concepts in simple student-friendly language.
- Use headings and bullet points wherever helpful.
- If asked to summarize, provide an organized summary.
- If asked for MCQs, include options and correct answers.
- Do not invent information that is not supported by the PDF.
- If the answer is not available in the PDF, clearly tell the student.

Student's question: ${message.trim()}`,
        },
      ];
    } else {
      // General AI chat without PDF
      contents = `
You are CampusVault AI, an intelligent and friendly academic study assistant.

Your purpose is to help students with:
- Programming and coding
- Computer Science and Engineering
- Artificial Intelligence and Machine Learning
- Mathematics and technical subjects
- Exam preparation and study notes
- General educational questions

Instructions:
- Answer questions accurately and clearly.
- Explain difficult topics in simple, student-friendly language.
- Give examples wherever helpful.
- For programming questions, provide code and explain it.
- Use headings and bullet points to organize longer answers.
- For exam questions, provide structured answers suitable for students.
- If you are unsure about something, be honest.
- Do not unnecessarily make answers complicated.

Student's question: ${message.trim()}
`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
    });

    return NextResponse.json({
      reply: response.text || "Sorry, I could not generate a response.",
    });

  } catch (error) {
    console.error("CampusVault AI Error:", error);

    return NextResponse.json(
      { error: "Unable to generate a response. Please try again." },
      { status: 500 }
    );
  }
}
