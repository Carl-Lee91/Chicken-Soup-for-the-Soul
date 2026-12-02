// Figma TypingIndicator — 답을 쓰는 중. 움직임 줄이기 설정이면 멈춘 점.
export default function TypingIndicator() {
  return (
    <span
      role="status"
      aria-label="답을 쓰고 있어요"
      className="inline-flex w-fit items-center gap-1 rounded-full bg-surface-subtle px-3 py-2"
    >
      {[1, 0.7, 0.4].map((opacity) => (
        <span
          key={opacity}
          style={{ opacity }}
          className="size-1.5 rounded-full bg-fg-tertiary motion-safe:animate-pulse"
        />
      ))}
    </span>
  );
}
