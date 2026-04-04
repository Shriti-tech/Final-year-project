import { useEffect, useRef, useState } from 'react';
import { chatbotApi } from '../api/campusApi';
import { useAuth } from '../context/AuthContext';
import { formatApiError, formatDateTime } from '../utils/formatters';

function ChatbotIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path d="M12 3c4.97 0 9 3.58 9 8s-4.03 8-9 8c-1.25 0-2.45-.23-3.54-.66L4 20l1.13-3.95C3.81 14.63 3 12.89 3 11c0-4.42 4.03-8 9-8Z" />
      <path d="M8.5 10.5h.01" />
      <path d="M12 10.5h.01" />
      <path d="M15.5 10.5h.01" />
    </svg>
  );
}

const quickPrompts = [
  'When is my next exam?',
  'Show my marks',
  'What should I study?'
];

export default function ChatbotWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesRef = useRef(null);

  useEffect(() => {
    if (!open || user?.role !== 'STUDENT') {
      return;
    }

    chatbotApi.history()
      .then(({ data }) => {
        setMessages(data);
        setError('');
      })
      .catch((err) => setError(formatApiError(err, 'Unable to load chatbot history.')));
  }, [open, user?.role]);

  useEffect(() => {
    if (!messagesRef.current) {
      return;
    }
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, loading]);

  if (user?.role !== 'STUDENT') {
    return null;
  }

  const sendMessage = async (messageText) => {
    const cleanMessage = messageText.trim();
    if (!cleanMessage || loading) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data } = await chatbotApi.send({
        userId: user.id,
        message: cleanMessage
      });
      setMessages(data.history);
      setInput('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to get chatbot reply.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-6 right-6 z-[10000] flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-[0_20px_60px_rgba(15,23,42,0.32)] transition hover:bg-teal-600"
        aria-label="Open student assistant"
      >
        <ChatbotIcon />
      </button>

      {open ? (
        <div className="fixed bottom-24 right-6 z-[10000] flex h-[32rem] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.26)]">
          <div className="border-b border-slate-100 bg-slate-900 px-5 py-4 text-white">
            <p className="title-font text-lg font-bold">Student Assistant</p>
            <p className="text-sm text-slate-200">Ask about exams, marks, and study priorities.</p>
          </div>

          <div className="border-b border-slate-100 px-4 py-3">
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div ref={messagesRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">
            {!messages.length ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
                Ask me about your next exam, your marks, or what subject needs more attention.
              </div>
            ) : null}

            {messages.map((message) => {
              const isUser = message.sender === 'USER';
              return (
                <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm shadow-sm ${isUser ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'}`}>
                    <p>{message.message}</p>
                    <p className={`mt-2 text-[11px] ${isUser ? 'text-slate-300' : 'text-slate-400'}`}>
                      {formatDateTime(message.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}

            {loading ? (
              <div className="flex justify-start">
                <div className="rounded-3xl bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                  Thinking...
                </div>
              </div>
            ) : null}
          </div>

          <form
            className="border-t border-slate-100 bg-white px-4 py-4"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(input);
            }}
          >
            {error ? <p className="mb-3 rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
            <div className="flex items-end gap-3">
              <textarea
                rows="2"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about exams, marks, or study tips..."
                className="min-h-[56px] flex-1 resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-400"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
