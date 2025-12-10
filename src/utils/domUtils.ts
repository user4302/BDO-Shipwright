import { WheelEvent } from 'react';

/**
 * Prevents the mouse wheel from changing input values by temporarily blurring the target element.
 * This is useful for number inputs where you want to prevent accidental value changes from scrolling.
 * 
 * @param {WheelEvent<HTMLInputElement>} e - The wheel event from the input element
 */
export const preventWheel = (e: WheelEvent<HTMLInputElement>): void => {
    const target = e.target as HTMLInputElement;
    target.blur();
    setTimeout(() => target.focus(), 0);
};
