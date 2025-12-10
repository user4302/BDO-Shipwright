/**
 * @fileoverview Ship Header Component
 * @component ShipHeader
 * @description Displays a header for a ship with back button, ship name, and completion status.
 * Shows a progress bar indicating the completion percentage of the ship's requirements.
 * @example
 * <ShipHeader
 *   ship={currentShip}
 *   onBack={handleBack}
 *   showBackButton={true}
 *   className="custom-class"
 * />
 */

import React from 'react';
import { Ship, MaterialRequirement } from '../../../types/ships';
import Button from '../../atoms/Button/Button';
import Icon from '../../atoms/Icon/Icon';
import './ShipHeader.css';

/**
 * Props for the ShipHeader component
 * @interface ShipHeaderProps
 */
interface ShipHeaderProps {
    /** The ship data to display */
    ship: Ship;
    /** Callback function when the back button is clicked */
    onBack?: () => void;
    /** Whether to show the back button */
    showBackButton?: boolean;
    /** Additional CSS class names */
    className?: string;
}

/**
 * ShipHeader Component
 * 
 * Displays a header section for a ship with navigation controls and progress tracking.
 * Shows the ship name, completion status, and a progress bar for overall completion.
 * 
 * @param {ShipHeaderProps} props - Component props
 * @returns {JSX.Element} The rendered ship header
 */
const ShipHeader: React.FC<ShipHeaderProps> = ({
    ship,
    onBack,
    showBackButton = true,
    className = '',
}) => {
    // Calculate completion percentage based on collected vs required materials
    const completionPercentage = ship.requirements.length > 0
        ? ship.requirements.reduce(
            (acc, req) => acc + Math.min((req.collected || 0) / req.quantity, 1),
            0
        ) / ship.requirements.length * 100
        : 0;

    const isComplete = completionPercentage >= 100;

    return (
        <div className={`ship-header ${className}`}>
            <div className="ship-header-content">
                {showBackButton && (
                    <Button
                        variant="secondary"
                        onClick={onBack}
                        className="back-button"
                    >
                        <Icon name="arrow-left" />
                        Back
                    </Button>
                )}
                <div className="ship-info">
                    <h2>{ship.ship_name}</h2>
                    <div className="ship-meta">
                        <span className="ship-type">{ship.ship_name}</span>
                        {isComplete && (
                            <span className="completion-badge">Completed</span>
                        )}
                    </div>
                </div>
            </div>
            <div className="ship-progress">
                <div className="progress-text">
                    {completionPercentage.toFixed(1)}% Complete
                </div>
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${completionPercentage}%` }}
                    />
                </div>
            </div>
        </div>
    );
};

export default ShipHeader;
