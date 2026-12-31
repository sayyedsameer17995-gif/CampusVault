
"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();

    const question =
      input.trim() ||
      (selectedFile ? "Summarize this PDF in simple language." : "");

    if (!question || loading) return;

    const fileToSend = selectedFile;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: fileToSend
          ? `📄 ${fileToSend.name}\n${question}`
          : question,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      let response: Response;

      if (fileToSend) {
        const formData = new FormData();
        formData.append("message", question);
        formData.append("file", fileToSend);

        response = await fetch("/api/chat", {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: question }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to connect to AI.";

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: `Error: ${errorMessage}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please select a PDF file.");
      e.target.value = "";
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      alert("PDF must be smaller than 15 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  function removeFile() {
    setSelectedFile(null);
  }

  return (
    <main className="min-h-dvh bg-slate-950 text-white flex flex-col">

      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950 px-4 py-4 sm:px-6">
        <h1 className="text-xl sm:text-2xl font-bold text-blue-400">
          CampusVault AI
        </h1>

        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Your personal AI study assistant
        </p>
      </header>

      <section className="flex-1 w-full max-w-4xl mx-auto px-3 py-5 sm:px-5 sm:py-6">

        {messages.length === 0 ? (
          <div className="text-center mt-16 sm:mt-28 px-2">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              How can I help you today?
            </h2>

            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Ask questions, upload PDFs, or get simple explanations
              of difficult topics.
            </p>

            <div className="mt-6 text-sm text-blue-300 space-y-3">
              <p>📄 Upload your study notes and ask questions.</p>
              <p>📚 Get summaries of lengthy PDFs.</p>
              <p>💡 Understand difficult concepts easily.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-5 pb-4">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex min-w-0 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`min-w-0 max-w-[92%] sm:max-w-[85%] rounded-2xl p-3 sm:p-4 whitespace-pre-wrap break-words text-sm sm:text-base leading-relaxed ${
                    message.role === "user"
                      ? "bg-blue-600"
                      : "bg-slate-800"
                  }`}
                >
                  <p className="text-xs font-semibold mb-2 opacity-70">
                    {message.role === "user" ? "You" : "CampusVault AI"}
                  </p>

                  {message.content}
                </div>
              </div>
            ))}

            {loading && (
              <p className="text-sm text-blue-400 animate-pulse">
                CampusVault AI is thinking...
              </p>
            )}

          </div>
        )}
      </section>

      <form
        onSubmit={sendMessage}
        className="sticky bottom-0 z-10 w-full max-w-4xl mx-auto border-t border-slate-800 bg-slate-950 p-3 sm:p-5"
      >

        {selectedFile && (
          <div className="mb-3 rounded-lg border border-slate-700 bg-slate-800 p-3">
            <div className="flex min-w-0 items-center justify-between gap-3">

              <p className="min-w-0 truncate text-xs sm:text-sm text-blue-300">
                📄 {selectedFile.name}
              </p>

              <button
                type="button"
                onClick={removeFile}
                className="shrink-0 text-sm text-red-400 hover:text-red-300"
              >
                Remove
              </button>

            </div>

            <p className="text-xs text-green-400 mt-2">
              ✓ PDF attached. Follow-up questions will use this PDF.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">

          <label className="w-full sm:w-auto shrink-0 cursor-pointer bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-center text-sm sm:text-base hover:border-blue-500">
            📎 Upload PDF

            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
              disabled={loading}
            />
          </label>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CampusVault AI anything..."
            className="w-full flex-1 min-w-0 rounded-xl bg-slate-800 border border-slate-700 p-3 sm:p-4 text-sm sm:text-base outline-none focus:border-blue-500"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || (!input.trim() && !selectedFile)}
            className="w-full sm:w-auto shrink-0 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold"
          >
            {loading ? "Thinking..." : "Send"}
          </button>

        </div>

        <p className="text-[11px] sm:text-xs text-slate-500 mt-2">
          PDF uploads up to 15 MB. Remove the PDF when you want to stop using it.
        </p>

      </form>
    </main>
  );
}
