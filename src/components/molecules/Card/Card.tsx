/**
 * @fileoverview Reusable card container component
 * @component Card
 * @description A flexible card component that serves as a container for content.
 * Supports hover effects, different padding variants, and click interactions.
 * @example
 * <Card hoverable={true} padding="medium" onClick={handleClick}>
 *   <h3>Card Title</h3>
 *   <p>Card content goes here</p>
 * </Card>
 */

import React from 'react';
import './Card.css';

/**
 * Props for the Card component
 * @interface CardProps
 */
interface CardProps {
    /** Content to display inside the card */
    children: React.ReactNode;
    /** Additional CSS class names */
    className?: string;
    /** Click handler for clickable cards */
    onClick?: () => void;
    /** Whether the card should have hover effects */
    hoverable?: boolean;
    /** Padding variant for the card content */
    padding?: 'none' | 'small' | 'medium' | 'large';
}

/**
 * Card component - Flexible container with hover and padding variants
 * @param {CardProps} props - Component props
 * @returns {JSX.Element} Rendered card element
 */
const Card: React.FC<CardProps> = ({
    children,
    className = '',
    onClick,
    hoverable = true,
    padding = 'medium',
}) => {
    // Build CSS class names dynamically based on props
    const classes = [
        'card',
        `card-${padding}`,
        hoverable && 'card-hoverable',
        onClick && 'card-clickable',
        className,
    ].filter(Boolean).join(' ');

    return (
        <div className={classes} onClick={onClick}>
            {children}
        </div>
    );
};

export default Card;
