export type FeedbackAudioTone = "ok" | "good" | "perfect" | "miss";

/** 판정 효과음 공통 gain (Web Audio 1.0 = 최대) */
const FEEDBACK_TONE_VOLUME = 1;

/** resume이 이보다 늦게 끝나면 판정과 어긋나므로 해당 톤은 버린다 */
const MAX_TONE_DELAY_MS = 150;

/**
 * 효과음 재생 함수 묶음을 생성한다.
 * iOS/WebKit은 AudioContext가 suspended/interrupted일 수 있고 제스처로 인정되지 않은
 * resume은 끝나지 않을 수 있으므로, 제스처마다 대기 없이 unlock을 다시 시도한다.
 * @returns 오디오 unlock, 톤 재생, 판정별 피드백 재생 함수
 */
export function createFeedbackAudio() {
  const audioContextRef: { current: AudioContext | null } = { current: null };
  let soundEnabled = true;

  /**
   * AudioContext 인스턴스를 만들거나 기존 것을 반환한다.
   * @returns 사용할 수 없는 환경이면 null
   */
  function getOrCreateAudioContext(): AudioContext | null {
    if (typeof window === "undefined") {
      return null;
    }

    if (audioContextRef.current?.state === "closed") {
      audioContextRef.current = null;
    }

    if (audioContextRef.current !== null) {
      return audioContextRef.current;
    }

    const AudioContextConstructor =
      window.AudioContext ||
      (
        window as Window &
          typeof globalThis & { webkitAudioContext?: typeof AudioContext }
      ).webkitAudioContext;

    if (!AudioContextConstructor) {
      return null;
    }

    try {
      audioContextRef.current = new AudioContextConstructor();
    } catch {
      return null;
    }

    return audioContextRef.current;
  }

  /**
   * iOS unlock용 무음 버퍼를 한 번 재생한다.
   * @param context 대상 AudioContext
   */
  function playSilentUnlockBuffer(context: AudioContext) {
    try {
      const buffer = context.createBuffer(1, 1, context.sampleRate || 22050);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.start(0);
    } catch {
      // unlock 실패해도 resume은 계속 시도
    }
  }

  /**
   * silent buffer 재생과 resume을 호출 콜스택 안에서 동기적으로 시작한다.
   * @param context 대상 AudioContext
   * @returns resume 완료 promise. 끝나지 않을 수 있으므로 공유해서 기다리지 않는다
   */
  function requestResume(context: AudioContext): Promise<void> {
    playSilentUnlockBuffer(context);

    try {
      return Promise.resolve(context.resume());
    } catch (error) {
      return Promise.reject(error);
    }
  }

  /**
   * context가 재생 가능하면 즉시, 아니면 resume 직후 재생한다.
   * @param play context를 받아 톤을 스케줄하는 함수
   */
  function playWhenRunning(play: (context: AudioContext) => void) {
    const context = getOrCreateAudioContext();
    if (context === null) {
      return;
    }

    if (context.state === "running") {
      play(context);
      return;
    }

    const requestedAt = Date.now();

    requestResume(context).then(
      () => {
        if (
          soundEnabled &&
          audioContextRef.current === context &&
          context.state === "running" &&
          Date.now() - requestedAt <= MAX_TONE_DELAY_MS
        ) {
          play(context);
        }
      },
      () => {
        // resume 거부 시 다음 제스처에서 재시도
      },
    );
  }

  /**
   * 사용자 제스처에서 오디오 잠금을 푼다. (Sound 토글·플릭 pointerup·keydown 등)
   */
  function unlockAudio() {
    if (!soundEnabled) {
      return;
    }

    const context = getOrCreateAudioContext();
    if (context !== null && context.state !== "running") {
      requestResume(context).catch(() => {
        // resume 거부 시 다음 제스처에서 재시도
      });
    }
  }

  /**
   * 짧은 효과음을 오실레이터 기반으로 재생한다.
   * @param context 재생에 사용할 AudioContext
   * @param frequency 재생할 주파수
   * @param startAt 재생 시작 시각
   * @param duration 재생 길이
   * @param volume 최대 볼륨
   * @param type 오실레이터 파형 종류
   */
  function playTone(
    context: AudioContext,
    frequency: number,
    startAt: number,
    duration: number,
    volume: number,
    type: OscillatorType,
  ) {
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gainNode.gain.setValueAtTime(0.0001, startAt);
    gainNode.gain.exponentialRampToValueAtTime(volume, startAt + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  /**
   * resume 이후 판정 톤을 스케줄한다.
   * @param context 재생에 사용할 AudioContext
   * @param tone ok, good, perfect, miss 중 하나
   */
  function playFeedbackTone(context: AudioContext, tone: FeedbackAudioTone) {
    const startAt = context.currentTime + 0.005;

    if (tone === "perfect") {
      playTone(context, 1244, startAt, 0.08, FEEDBACK_TONE_VOLUME, "sine");
      playTone(
        context,
        1568,
        startAt + 0.05,
        0.12,
        FEEDBACK_TONE_VOLUME,
        "triangle",
      );
      return;
    }

    if (tone === "miss") {
      playTone(context, 165, startAt, 0.11, FEEDBACK_TONE_VOLUME, "triangle");
      return;
    }

    playTone(
      context,
      tone === "good" ? 988 : 880,
      startAt,
      tone === "good" ? 0.07 : 0.06,
      FEEDBACK_TONE_VOLUME,
      "square",
    );
  }

  /**
   * 판정 종류에 맞는 효과음 패턴을 재생한다.
   * @param tone ok, good, perfect, miss 중 하나
   */
  function triggerAudioFeedback(tone: FeedbackAudioTone) {
    if (!soundEnabled) {
      return;
    }

    playWhenRunning((context) => {
      playFeedbackTone(context, tone);
    });
  }

  /**
   * Sound ON 제스처에서 unlock + 짧은 확인음을 재생한다.
   */
  function playEnableChime() {
    playWhenRunning((context) => {
      playTone(
        context,
        880,
        context.currentTime + 0.005,
        0.06,
        FEEDBACK_TONE_VOLUME,
        "sine",
      );
    });
  }

  /**
   * 효과음 사용 여부를 갱신한다.
   * @param enabled 효과음 재생 여부
   * @param options.playChime Sound ON 제스처에서 확인음 재생 여부
   */
  function setSoundEnabled(
    enabled: boolean,
    options?: { playChime?: boolean },
  ) {
    soundEnabled = enabled;
    // 제스처 밖 초기화에서 AudioContext를 만들지 않도록 확인음 요청 때만 재생한다.
    if (enabled && options?.playChime) {
      playEnableChime();
    }
  }

  /**
   * 사용 중인 AudioContext를 닫는다.
   */
  function closeAudioContext() {
    if (audioContextRef.current !== null) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }

  return {
    unlockAudio,
    playTone,
    setSoundEnabled,
    triggerAudioFeedback,
    closeAudioContext,
  };
}
