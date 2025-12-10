import React from 'react';
import Button from '../Button/Button';
import './Modal.css';

/**
 * Props for the Modal component
 * @property {boolean} isOpen - Controls the visibility of the modal
 * @property {() => void} onClose - Callback function to close the modal
 * @property {string} title - The title displayed in the modal header
 * @property {React.ReactNode} children - The content to be rendered inside the modal body
 * @property {'sm' | 'md' | 'lg'} [size='md'] - Optional size variant of the modal
 * @property {string} [className=''] - Optional additional CSS class names
 */
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

/**
 * A reusable modal/dialog component with overlay and close functionality
 * 
 * @component
 * @example
 * ```tsx
 * <Modal
 *   isOpen={isModalOpen}
 *   onClose={() => setIsModalOpen(false)}
 *   title="Example Modal"
 *   size="md"
 * >
 *   <p>Modal content goes here</p>
 * </Modal>
 * ```
 * 
 * @param {ModalProps} props - The component props
 * @returns {React.ReactElement | null} The modal component or null if not open
 */
export const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    children,
    size = 'md',
    className = '',
}) => {
    // Early return if modal is not open to prevent unnecessary rendering
    if (!isOpen) return null;

    /**
     * Handles the click event on the modal overlay
     * Closes the modal only if the click is directly on the overlay (not on the modal content)
     * @param {React.MouseEvent} e - The mouse event
     */
    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div
            className={`modal-overlay ${className}`}
            onClick={handleOverlayClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <div className={`modal-content ${size}`}>
                <div className="modal-header">
                    <h3 id="modal-title" className="modal-title">{title}</h3>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="modal-close-button"
                    >
                        ×
                    </Button>
                </div>
                <div className="modal-body">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;
