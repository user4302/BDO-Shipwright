/**
 * @fileoverview Icon component wrapper for Bootstrap Icons
 * @component Icon
 * @description A flexible icon component that wraps Bootstrap Icons with size variants
 * and optional click handlers. Provides consistent icon styling across the application.
 * @example
 * <Icon name="star" size="medium" onClick={handleClick} />
 * <Icon name="check-circle" size="small" />
 */

import React from 'react';
import './Icon.css';

/**
 * Props for the Icon component
 * @interface IconProps
 */
interface IconProps {
    /** Bootstrap icon name (without 'bi-' prefix) */
    name: string;
    /** Additional CSS class names */
    className?: string;
    /** Size variant of the icon */
    size?: 'small' | 'medium' | 'large';
    /** Optional click handler for interactive icons */
    onClick?: () => void;
}

/**
 * Icon component - Bootstrap Icons wrapper with size variants and click handling
 * @param {IconProps} props - Component props
 * @returns {JSX.Element} Rendered icon element
 */
const Icon: React.FC<IconProps> = ({
    name,
    className = '',
    size = 'medium',
    onClick,
}) => {
    // Build CSS class names dynamically based on props
    const classes = [
        'icon',
        `icon-${size}`,
        onClick && 'icon-clickable',
        className,
    ].filter(Boolean).join(' ');

    return (
        <i className={`bi bi-${name} ${classes}`} onClick={onClick} />
    );
};

export default Icon;
