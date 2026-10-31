import { createSignal, onCleanup, onMount } from "solid-js";

/**
 * 문서 표시 여부를 추적하고, 다시 보일 때 숨겨져 있던 시간을 알려준다.
 * @param onResume 복귀 시 숨겨져 있던 시간(ms)을 받는 콜백
 * @returns 현재 문서가 보이는지 나타내는 accessor
 */
export function createDocumentVisible(onResume: (hiddenMs: number) => void) {
  const [visible, setVisible] = createSignal(
    typeof document === "undefined" || !document.hidden,
  );
  let hiddenAt = 0;

  onMount(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
      } else if (hiddenAt > 0) {
        onResume(Date.now() - hiddenAt);
        hiddenAt = 0;
      }

      setVisible(!document.hidden);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    onCleanup(() => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    });
  });

  return visible;
}
