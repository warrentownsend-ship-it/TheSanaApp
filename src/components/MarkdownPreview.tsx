import type { ReactNode } from 'react';
import { parseMarkdownBlocks } from '../utils/shareCodec';

interface MarkdownPreviewProps {
  content: string;
}

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return token;
  });
}

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const blocks = parseMarkdownBlocks(content);

  if (blocks.length === 0) {
    return (
      <div className="flex h-full min-h-[240px] items-center justify-center text-sm text-slate-500">
        Start writing in the editor to see formatted output here.
      </div>
    );
  }

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-slate-700">
      {blocks.map((block, index) => {
        if (block.type === 'h1') {
          return (
            <h3 key={index} className="font-display text-xl font-bold tracking-tight text-slate-900">
              {renderInlineFormatting(block.text)}
            </h3>
          );
        }
        if (block.type === 'h2') {
          return (
            <h4 key={index} className="font-display text-lg font-semibold tracking-tight text-slate-900">
              {renderInlineFormatting(block.text)}
            </h4>
          );
        }
        if (block.type === 'h3') {
          return (
            <h5 key={index} className="font-display text-base font-semibold text-slate-900">
              {renderInlineFormatting(block.text)}
            </h5>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5 text-slate-700">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineFormatting(item)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === 'code') {
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-6 text-slate-100"
            >
              <code>{block.code}</code>
            </pre>
          );
        }
        return <p key={index}>{renderInlineFormatting(block.text)}</p>;
      })}
    </div>
  );
}
