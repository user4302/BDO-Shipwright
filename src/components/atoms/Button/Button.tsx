/**
 * @fileoverview Reusable button component with multiple variants and sizes
 * @component Button
 * @description A flexible button component that supports different visual styles (primary, secondary, danger)
 * and sizes (small, medium, large) with proper hover and active states.
 * @example
 * <Button variant="primary" size="medium" onClick={handleClick}>
 *   Click me
 * </Button>
 */

import React from 'react';
import './Button.css';

/**
 * Props for the Button component
 * @interface ButtonProps
 */
export interface ButtonProps {
    /** Content to display inside the button */
    children: React.ReactNode;
    /** Click handler function */
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
    /** Visual style variant of the button */
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'link' | 'icon';
    /** Size variant of the button */
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    /** Whether the button is disabled */
    disabled?: boolean;
    /** HTML button type attribute */
    type?: 'button' | 'submit' | 'reset';
    /** Additional CSS class names */
    className?: string;
}

/**
 * Button component - A reusable button with multiple variants and sizes
 * @param {ButtonProps} props - Component props
 * @returns {JSX.Element} Rendered button element
 */
const Button: React.FC<ButtonProps> = ({
    children,
    onClick,
    variant = 'primary',
    size = 'medium',
    disabled = false,
    type = 'button',
    className = '',
}) => {
    // Build CSS class names dynamically based on props
    const classes = [
        'btn',
        variant && `btn-${variant}`,
        size && `btn-${size}`,
        disabled && 'btn-disabled',
        className,
    ].filter(Boolean).join(' ');

    return (
        <button
            className={classes}
            onClick={onClick}
            disabled={disabled}
            type={type}
        >
            {children}
        </button>
    );
};

export default Button;
