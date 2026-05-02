import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

interface MarkdownMessageProps {
  content: string;
}

export default function MarkdownMessage({ content }: MarkdownMessageProps) {
  return (
    <div className="markdown-message break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1({ children }) {
            return (
              <h1 className="mb-3 mt-2 text-xl font-bold text-slate-900">
                {children}
              </h1>
            );
          },

          h2({ children }) {
            return (
              <h2 className="mb-2 mt-3 text-lg font-semibold text-slate-900">
                {children}
              </h2>
            );
          },

          h3({ children }) {
            return (
              <h3 className="mb-2 mt-3 text-base font-semibold text-slate-900">
                {children}
              </h3>
            );
          },

          p({ children }) {
            return (
              <p className="mb-2 whitespace-pre-wrap last:mb-0">{children}</p>
            );
          },

          ul({ children }) {
            return <ul className="mb-2 list-disc space-y-1 pl-5">{children}</ul>;
          },

          ol({ children }) {
            return (
              <ol className="mb-2 list-decimal space-y-1 pl-5">{children}</ol>
            );
          },

          li({ children }) {
            return <li className="pl-1">{children}</li>;
          },

          blockquote({ children }) {
            return (
              <blockquote className="my-2 border-l-4 border-slate-300 pl-3 text-slate-600">
                {children}
              </blockquote>
            );
          },

          code({ children, className }) {
            const match = /language-(\w+)/.exec(className || "");
            const language = match?.[1];

            if (!language) {
              return (
                <code className="rounded bg-slate-100 px-1 py-0.5 text-xs text-rose-600">
                  {children}
                </code>
              );
            }

            return (
              <div className="my-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
                  <span>{language}</span>
                </div>

                <SyntaxHighlighter
                  language={language}
                  style={oneDark}
                  customStyle={{
                    margin: 0,
                    padding: "16px",
                    background: "transparent",
                    fontSize: "12px",
                    lineHeight: "1.7",
                  }}
                  codeTagProps={{
                    style: {
                      fontFamily:
                        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                    },
                  }}
                >
                  {String(children).replace(/\n$/, "")}
                </SyntaxHighlighter>
              </div>
            );
          },

          pre({ children }) {
            return <>{children}</>;
          },

          a({ children, href }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline underline-offset-2"
              >
                {children}
              </a>
            );
          },

          table({ children }) {
            return (
              <div className="my-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  {children}
                </table>
              </div>
            );
          },

          th({ children }) {
            return (
              <th className="border border-slate-300 bg-slate-100 px-2 py-1 font-semibold">
                {children}
              </th>
            );
          },

          td({ children }) {
            return <td className="border border-slate-300 px-2 py-1">{children}</td>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}