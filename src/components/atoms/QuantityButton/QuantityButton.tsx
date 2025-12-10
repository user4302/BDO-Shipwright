/**
 * @fileoverview Increment/decrement button component for quantity controls
 * @component QuantityButton
 * @description A specialized button for adjusting quantities with distinct styling
 * for increment (+) and decrement (-) actions. Includes hover effects and disabled states.
 * @example
 * <QuantityButton type="increment" onClick={increment} disabled={isMax} />
 * <QuantityButton type="decrement" onClick={decrement} disabled={isMin} />
 */

import React from 'react';
import Button from '../Button/Button';
import './QuantityButton.css';

/**
 * Props for the QuantityButton component
 * @interface QuantityButtonProps
 */
interface QuantityButtonProps {
    /** Type of button - either 'increment' for + or 'decrement' for - */
    type: 'increment' | 'decrement';
    /** Click handler function */
    onClick: () => void;
    /** Whether the button is disabled */
    disabled?: boolean;
    /** Additional CSS class names */
    className?: string;
}

/**
 * QuantityButton component - Specialized button for increment/decrement actions
 * @param {QuantityButtonProps} props - Component props
 * @returns {JSX.Element} Rendered button element
 */
const QuantityButton: React.FC<QuantityButtonProps> = ({
    type,
    onClick,
    disabled = false,
    className = '',
}) => {
    // Build CSS class names dynamically based on props
    const classes = [
        'quantity-btn',
        `quantity-btn-${type}`,
        disabled && 'quantity-btn-disabled',
        className,
    ].filter(Boolean).join(' ');

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={onClick}
            disabled={disabled}
            type="button"
            className={classes}
        >
            {type === 'increment' ? '+' : '-'}
        </Button>
    );
};

export default QuantityButton;
