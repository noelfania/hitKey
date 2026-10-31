import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFeedbackAudio } from "./feedbackAudio";

const contexts: FakeAudioContext[] = [];

class FakeAudioContext {
  state = "suspended";
  sampleRate = 44100;
  currentTime = 0;
  destination = {};
  resume = vi.fn(() => new Promise<void>(() => undefined));
  close = vi.fn(async () => undefined);
  createOscillator = vi.fn(() => ({
    type: "sine",
    frequency: { setValueAtTime: vi.fn() },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  }));

  constructor() {
    contexts.push(this);
  }

  createBuffer() {
    return {};
  }

  createBufferSource() {
    return { buffer: null, connect: vi.fn(), start: vi.fn() };
  }

  createGain() {
    return {
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
    };
  }
}

describe("createFeedbackAudio", () => {
  beforeEach(() => {
    contexts.length = 0;
    vi.stubGlobal("window", { AudioContext: FakeAudioContext });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("does not create a context outside a gesture", () => {
    createFeedbackAudio().setSoundEnabled(true);

    expect(contexts).toHaveLength(0);
  });

  it("retries resume on every gesture while an earlier resume never settles", () => {
    const audio = createFeedbackAudio();

    audio.unlockAudio();
    audio.unlockAudio();

    expect(contexts[0].resume).toHaveBeenCalledTimes(2);
  });

  it("plays immediately once running even if an earlier resume never settled", () => {
    const audio = createFeedbackAudio();

    audio.unlockAudio();
    contexts[0].state = "running";
    audio.triggerAudioFeedback("ok");

    expect(contexts[0].createOscillator).toHaveBeenCalledTimes(1);
  });

  it("retries resume from the interrupted state", () => {
    const audio = createFeedbackAudio();

    audio.unlockAudio();
    contexts[0].state = "interrupted";
    audio.unlockAudio();

    expect(contexts[0].resume).toHaveBeenCalledTimes(2);
  });

  it("plays the tone when resume finishes promptly", async () => {
    const audio = createFeedbackAudio();

    audio.unlockAudio();
    contexts[0].resume.mockImplementationOnce(async () => {
      contexts[0].state = "running";
    });
    audio.triggerAudioFeedback("miss");
    await Promise.resolve();
    await Promise.resolve();

    expect(contexts[0].createOscillator).toHaveBeenCalledTimes(1);
  });

  it("drops a tone when resume finishes too late", async () => {
    vi.useFakeTimers();
    const audio = createFeedbackAudio();
    let finishResume = () => {};

    audio.unlockAudio();
    contexts[0].resume.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishResume = resolve;
        }),
    );
    audio.triggerAudioFeedback("ok");
    vi.advanceTimersByTime(151);
    contexts[0].state = "running";
    finishResume();
    await Promise.resolve();
    await Promise.resolve();

    expect(contexts[0].createOscillator).not.toHaveBeenCalled();
  });

  it("stays silent and creates nothing while sound is off", () => {
    const audio = createFeedbackAudio();

    audio.setSoundEnabled(false);
    audio.unlockAudio();
    audio.triggerAudioFeedback("ok");

    expect(contexts).toHaveLength(0);
  });

  it("creates a new context after the previous one is closed", () => {
    const audio = createFeedbackAudio();

    audio.unlockAudio();
    contexts[0].state = "closed";
    audio.unlockAudio();

    expect(contexts).toHaveLength(2);
  });
});
