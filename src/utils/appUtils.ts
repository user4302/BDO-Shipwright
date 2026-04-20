/**
 * Prevent wheel event on number input to avoid accidental value changes
 * @param e - Wheel event from input element
 */
export const preventWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    target.blur();
    setTimeout(() => target.focus(), 0);
};
