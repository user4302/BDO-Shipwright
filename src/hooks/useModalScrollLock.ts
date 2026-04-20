import { useEffect, useRef } from 'react';

/**
 * Hook to prevent body scrolling when modals are open
 * @param isProcessingPopupOpen - Whether processing popup is open
 * @param isBarteringPopupOpen - Whether bartering popup is open
 * @param isGoalPopupOpen - Whether goal popup is open
 * @returns Ref containing scroll position
 */
export const useModalScrollLock = (isProcessingPopupOpen: boolean, isBarteringPopupOpen: boolean, isGoalPopupOpen: boolean) => {
    const scrollPositionRef = useRef<number>(0);

    useEffect(() => {
        const isAnyModalOpen = isProcessingPopupOpen || isBarteringPopupOpen || isGoalPopupOpen;

        if (isAnyModalOpen) {
            // Save current scroll position using documentElement
            const scrollY = document.documentElement.scrollTop || document.body.scrollTop;

            // Store scroll position in ref for restoration
            scrollPositionRef.current = scrollY;

            // Add modal-open class and set top position to maintain scroll position
            document.body.classList.add('modal-open');
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.left = '0';
            document.body.style.right = '0';
        } else {
            // Remove modal-open class
            document.body.classList.remove('modal-open');

            // Restore scroll position from ref
            const scrollY = scrollPositionRef.current;

            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';

            // Use requestAnimationFrame to ensure DOM updates before scrolling
            requestAnimationFrame(() => {
                window.scrollTo(0, scrollY);
            });
        }

        // Cleanup on unmount
        return () => {
            document.body.classList.remove('modal-open');
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            const scrollY = scrollPositionRef.current;
            requestAnimationFrame(() => {
                window.scrollTo(0, scrollY);
            });
        };
    }, [isProcessingPopupOpen, isBarteringPopupOpen, isGoalPopupOpen]);

    return scrollPositionRef;
};
