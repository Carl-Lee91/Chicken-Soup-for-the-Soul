'use client';

import { useRouter } from 'next/navigation';

import IconButton from './IconButton';

/** 앞 화면으로. 바로 들어와서 앞 화면이 없으면 fallback 으로 간다. */
export default function BackButton({ fallback }: { fallback: string }) {
  const router = useRouter();
  return (
    <IconButton
      icon="back"
      label="뒤로"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
    />
  );
}
