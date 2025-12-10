/**
 * @fileoverview Reusable progress bar component for visualizing completion status
 * @component ProgressBar
 * @description A flexible progress bar that can display percentage, text, and custom colors.
 * Supports both text and percentage display modes with smooth animations.
 * @example
 * <ProgressBar value={75} max={100} showPercentage={true} showText={true} />
 */

import React from 'react';
import './ProgressBar.css';

/**
 * Props for the ProgressBar component
 * @interface ProgressBarProps
 */
interface ProgressBarProps {
    /** Current progress value */
    value: number;
    /** Maximum value for the progress bar */
    max: number;
    /** Whether to show percentage display */
    showPercentage?: boolean;
    /** Whether to show value/max text */
    showText?: boolean;
    /** Custom color for the progress fill */
    color?: string;
    /** Additional CSS class names */
    className?: string;
}

/**
 * ProgressBar component - Visual indicator of progress/completion
 * @param {ProgressBarProps} props - Component props
 * @returns {JSX.Element} Rendered progress bar element
 */
const ProgressBar: React.FC<ProgressBarProps> = ({
    value,
    max,
    showPercentage = true,
    showText = true,
    color,
    className = '',
}) => {
    // Calculate percentage based on value and max
    const percentage = max > 0 ? (value / max) * 100 : 0;

    // Format display text
    const displayText = showText ? `${value} / ${max}` : '';
    const displayPercentage = showPercentage ? `${percentage.toFixed(1)}%` : '';

    return (
        <div className={`progress-bar ${className}`}>
            <div className="progress-track">
                {/* Progress fill with dynamic width and color */}
                <div
                    className="progress-fill"
                    style={{
                        width: `${percentage}%`,
                        backgroundColor: color || (percentage >= 100 ? '#2ecc71' : '#3498db'),
                    }}
                />
                {/* Text overlay showing progress information */}
                {showText && (
                    <span className="progress-text">
                        {displayText}
                        {showPercentage && ` (${displayPercentage})`}
                    </span>
                )}
            </div>
        </div>
    );
};

export default ProgressBar;
