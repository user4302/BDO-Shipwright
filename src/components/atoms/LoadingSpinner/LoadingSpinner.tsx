/**
 * @fileoverview Animated loading spinner component
 * @component LoadingSpinner
 * @description A customizable loading spinner with different size variants.
 * Provides visual feedback during loading states with smooth rotation animation.
 * @example
 * <LoadingSpinner size="medium" />
 * <LoadingSpinner size="large" className="custom-spinner" />
 */

import React from 'react';
import './LoadingSpinner.css';

/**
 * Props for the LoadingSpinner component
 * @interface LoadingSpinnerProps
 */
interface LoadingSpinnerProps {
    /** Size variant of the spinner */
    size?: 'small' | 'medium' | 'large';
    /** Additional CSS class names */
    className?: string;
}

/**
 * LoadingSpinner component - Animated loading indicator
 * @param {LoadingSpinnerProps} props - Component props
 * @returns {JSX.Element} Rendered spinner element
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    size = 'medium',
    className = '',
}) => {
    // Build CSS class names dynamically based on props
    const classes = [
        'loading-spinner',
        `loading-spinner-${size}`,
        className,
    ].filter(Boolean).join(' ');

    return (
        <div className={classes}>
            <div className="spinner-circle"></div>
        </div>
    );
};

export default LoadingSpinner;
