/**
 * @fileoverview Progress Tracker Component
 * @component ProgressTracker
 * @description Displays a visual progress tracker for material requirements.
 * Shows overall completion percentage and individual item status in both compact and detailed views.
 * @example
 * <ProgressTracker
 *   requirements={materials}
 *   showPercentage={true}
 *   showText={true}
 *   compact={false}
 * />
 */

import React from 'react';
import { MaterialRequirement } from '../../../types/ships';
import ProgressBar from '../../atoms/ProgressBar/ProgressBar';
import Icon from '../../atoms/Icon/Icon';
import './ProgressTracker.css';

/**
 * Props for the ProgressTracker component
 * @interface ProgressTrackerProps
 */
interface ProgressTrackerProps {
    /** Array of material requirements to track */
    requirements: MaterialRequirement[];
    /** Whether to show the percentage value */
    showPercentage?: boolean;
    /** Whether to show text labels */
    showText?: boolean;
    /** Use compact view with minimal UI */
    compact?: boolean;
    /** Additional CSS class names */
    className?: string;
}

/**
 * ProgressTracker Component
 * 
 * Tracks and displays progress for a set of material requirements.
 * Supports both compact and detailed views with configurable display options.
 * 
 * @param {ProgressTrackerProps} props - Component props
 * @returns {JSX.Element} The rendered progress tracker
 */
const ProgressTracker: React.FC<ProgressTrackerProps> = ({
    requirements,
    showPercentage = true,
    showText = true,
    compact = false,
    className = '',
}) => {
    // Calculate progress statistics
    const totalCollected = requirements.reduce((acc, req) => acc + (req.collected || 0), 0);
    const totalRequired = requirements.reduce((acc, req) => acc + req.quantity, 0);
    const completedCount = requirements.filter(req => (req.collected || 0) >= req.quantity).length;
    const totalCount = requirements.length;

    if (compact) {
        return (
            <div className={`progress-tracker compact ${className}`}>
                <div className="compact-progress">
                    <ProgressBar
                        value={totalCollected}
                        max={totalRequired}
                        showPercentage={showPercentage}
                        showText={showText}
                    />
                </div>
                <div className="compact-stats">
                    <Icon name="check-circle" />
                    <span>{completedCount}/{totalCount}</span>
                </div>
            </div>
        );
    }

    return (
        <div className={`progress-tracker ${className}`}>
            <div className="progress-overview">
                <div className="progress-main">
                    <ProgressBar
                        value={totalCollected}
                        max={totalRequired}
                        showPercentage={showPercentage}
                        showText={showText}
                    />
                </div>
                <div className="progress-stats">
                    <div className="stat-item">
                        <Icon name="check-circle" />
                        <span>{completedCount} Complete</span>
                    </div>
                    <div className="stat-item">
                        <Icon name="clock" />
                        <span>{totalCount - completedCount} Remaining</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgressTracker;
