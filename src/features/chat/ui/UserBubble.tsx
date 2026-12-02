// Figma UserBubble — Moon Shot 바탕, 오른쪽, 오른쪽 아래 모서리만 작게. 최대 폭 280.
export default function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-70 rounded-xl rounded-br-sm bg-brand-primary px-4 py-3 text-body-1 break-words whitespace-pre-wrap text-brand-on-primary">
        {text}
      </p>
    </div>
  );
}
