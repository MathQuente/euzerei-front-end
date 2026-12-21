import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { focusRing } from '../styles/focus'

export function ReviewMarkdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      disallowedElements={['img']}
      components={{
        p: ({ children }) => (
          <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
        ),
        a: ({ children, href }) =>
          href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className={`text-primary-link hover:underline rounded-sm ${focusRing}`}
            >
              {children}
            </a>
          ) : (
            <span>{children}</span>
          ),
        strong: ({ children }) => (
          <strong className="font-semibold text-white">{children}</strong>
        ),
        ul: ({ children }) => (
          <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal list-inside mb-2 space-y-1">
            {children}
          </ol>
        ),
        code: ({ children }) => (
          <code className="px-1 py-0.5 rounded bg-dark-bg text-primary-link text-xs">
            {children}
          </code>
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  )
}
