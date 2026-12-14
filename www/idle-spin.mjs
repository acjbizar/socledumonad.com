const radiansPerMillisecond = 2 * Math.PI / 60_000;

export function idleSpinStep(previousTime, now, resumeAt, stopped) {
    if (previousTime === undefined || stopped || now <= resumeAt) return 0;

    // Don't jump ahead after the tab was hidden or while waiting to resume.
    const delta = Math.min(50, Math.max(0, now - Math.max(previousTime, resumeAt)));
    return radiansPerMillisecond * delta;
}
