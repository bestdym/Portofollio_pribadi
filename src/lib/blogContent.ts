export interface QAItem {
  question: string;
  answer: string;
}

export type ContentBlock =
  | { type: 'qa'; items: QAItem[] }
  | { type: 'paragraph'; text: string };

export function formatDate(dateString?: string) {
  if (!dateString) return '';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(dateString));
  } catch {
    return '';
  }
}

/**
 * Parse blog content into regular paragraphs and structured Q&A pairs.
 * Supports lines prefixed with Q:/Tanya:/T: and A:/Jawab:/J:
 */
export function parseBlogContent(content: string): { blocks: ContentBlock[]; qaItems: QAItem[] } {
  const rawBlocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const blocks: ContentBlock[] = [];
  const allQA: QAItem[] = [];

  for (const block of rawBlocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const hasQA = lines.some((l) => /^(Q:|Tanya:|T:)/i.test(l));

    if (hasQA) {
      const qaItems: QAItem[] = [];
      let currentQ = '';
      let currentA: string[] = [];

      const flush = () => {
        if (currentQ) {
          qaItems.push({
            question: currentQ,
            answer: currentA.join('\n').trim(),
          });
          currentQ = '';
          currentA = [];
        }
      };

      for (const line of lines) {
        if (/^(Q:|Tanya:|T:)/i.test(line)) {
          flush();
          currentQ = line.replace(/^(Q:|Tanya:|T:)\s*/i, '').trim();
        } else if (/^(A:|Jawab:|J:)/i.test(line)) {
          currentA.push(line.replace(/^(A:|Jawab:|J:)\s*/i, '').trim());
        } else if (currentQ) {
          currentA.push(line);
        }
      }
      flush();

      if (qaItems.length > 0) {
        allQA.push(...qaItems);
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && lastBlock.type === 'qa') {
          lastBlock.items.push(...qaItems);
        } else {
          blocks.push({ type: 'qa', items: qaItems });
        }
        continue;
      }
    }

    blocks.push({ type: 'paragraph', text: block });
  }

  return { blocks, qaItems: allQA };
}
