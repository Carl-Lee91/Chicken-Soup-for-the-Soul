// Figma QuoteBlock — 세이지 옅은 바탕 + 왼쪽 세이지 선 + 세리프.
export default function QuoteBlock({ text, source }: { text: string; source?: string }) {
  return (
    <figure className="rounded-l-sm rounded-r-md border-l-3 border-accent-default bg-accent-soft px-4 py-3">
      <blockquote className="font-serif text-quote whitespace-pre-wrap text-fg-primary">
        {text}
      </blockquote>
      {source && (
        <figcaption className="mt-2 text-caption text-accent-default">— {source}</figcaption>
      )}
    </figure>
  );
}
