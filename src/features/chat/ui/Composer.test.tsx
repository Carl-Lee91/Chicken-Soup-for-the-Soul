import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { MAX_INPUT_LENGTH } from '@/entities/conversation';

import Composer from './Composer';

function setup(props: Partial<Parameters<typeof Composer>[0]> = {}) {
  const onChange = vi.fn();
  const onSend = vi.fn();
  const onStop = vi.fn();
  const utils = render(
    <Composer
      value=""
      onChange={onChange}
      onSend={onSend}
      onStop={onStop}
      streaming={false}
      {...props}
    />,
  );
  return { ...utils, onChange, onSend, onStop };
}

describe('Composer (Figma Composer)', () => {
  it('글이 없으면 보내기를 누를 수 없다', () => {
    setup({ value: '   ' });
    expect(screen.getByRole('button', { name: '보내기' })).toBeDisabled();
  });

  it('글이 있으면 보내기로 보낸다', async () => {
    const { onSend } = setup({ value: '힘들어요' });
    await userEvent.click(screen.getByRole('button', { name: '보내기' }));
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('입력은 위로 알린다', async () => {
    const { onChange } = setup();
    await userEvent.type(screen.getByRole('textbox', { name: '고민 입력' }), '아');
    expect(onChange).toHaveBeenCalledWith('아');
  });

  it('글자 수를 보여 주고, 넘치면 보내지 못한다', () => {
    setup({ value: '가'.repeat(MAX_INPUT_LENGTH + 1) });
    expect(
      screen.getByText(`${(MAX_INPUT_LENGTH + 1).toLocaleString('ko-KR')} / 2,000`),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '보내기' })).toBeDisabled();
  });

  it('답이 오는 동안은 멈춤 버튼을 보여 준다', async () => {
    const { onStop } = setup({ value: '', streaming: true });
    expect(screen.queryByRole('button', { name: '보내기' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '답변 멈추기' }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('Ctrl/⌘ + Enter 로도 보낸다', async () => {
    const { onSend } = setup({ value: '힘들어요' });
    screen.getByRole('textbox', { name: '고민 입력' }).focus();
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    expect(onSend).toHaveBeenCalledTimes(1);
  });
});
