/**
 * @fileoverview Ship Card Component
 * @component ShipCard
 * @description A card component that displays ship information and progress.
 * Provides an interactive element for ship selection and progress tracking.
 * Supports both compact and detailed views with progress visualization.
 * @example
 * <ShipCard
 *   ship={shipData}
 *   onClick={() => selectShip(shipData.id)}
 *   showProgress={true}
 *   compact={false}
 *   className="custom-class"
 * />
 */

import React from 'react';
import { Ship } from '../../../types/ships';
import Card from '../../molecules/Card/Card';
import ProgressTracker from '../../molecules/ProgressTracker/ProgressTracker';
import Icon from '../../atoms/Icon/Icon';
import './ShipCard.css';

/**
 * Props for the ShipCard component
 * @interface ShipCardProps
 */
interface ShipCardProps {
    /** The ship data to display */
    ship: Ship;
    /** Callback function when the card is clicked */
    onClick?: () => void;
    /** Whether to show the progress tracker */
    showProgress?: boolean;
    /** Use compact view with minimal UI */
    compact?: boolean;
    /** Additional CSS class names */
    className?: string;
}

/**
 * ShipCard Component
 * 
 * Displays a ship's information in a card format with progress tracking.
 * Shows completion status and supports both compact and detailed views.
 * 
 * @param {ShipCardProps} props - Component props
 * @returns {JSX.Element} The rendered ship card component
 */
const ShipCard: React.FC<ShipCardProps> = ({
    ship,
    onClick,
    showProgress = true,
    compact = false,
    className = '',
}) => {
    // Calculate completion statistics
    const completedCount = ship.requirements.filter(req => (req.collected || 0) >= req.quantity).length;
    const totalCount = ship.requirements.length;
    const isComplete = completedCount === totalCount;

    return (
        <Card
            onClick={onClick}
            hoverable={!compact}
            className={`ship-card ${compact ? 'compact' : ''} ${isComplete ? 'completed' : ''} ${className}`}
        >
            <div className="ship-card-content">
                <div className="ship-card-header">
                    <div className="ship-info">
                        <h3>{ship.ship_name}</h3>
                        <span className="ship-type">{ship.ship_name}</span>
                    </div>
                    {isComplete && (
                        <div className="completion-indicator">
                            <Icon name="check-circle-fill" />
                        </div>
                    )}
                </div>

                {showProgress && (
                    <div className="ship-card-progress">
                        <ProgressTracker
                            requirements={ship.requirements}
                            compact={compact}
                            showPercentage={!compact}
                            showText={!compact}
                        />
                        <div className="progress-summary">
                            <span className="progress-text">
                                {completedCount}/{totalCount} Complete
                            </span>
                            {compact && (
                                <span className="progress-percentage">
                                    {((completedCount / totalCount) * 100).toFixed(0)}%
                                </span>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default ShipCard;
