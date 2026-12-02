// Figma SuggestionChip — 빈 대화(CHT-01)의 예시 고민. 누르면 입력창에 채워진다.
export default function SuggestionChip({
  text,
  onPick,
}: {
  text: string;
  onPick: (text: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onPick(text)}
      className="min-h-11 rounded-full border border-line-default bg-surface-base px-4 py-3 text-body-2 text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:bg-surface-subtle"
    >
      {text}
    </button>
  );
}
