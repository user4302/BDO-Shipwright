/**
 * @fileoverview Quick View Popup Component
 * @component QuickViewPopup
 * @description A modal dialog that displays a summary of a ship's requirements.
 * Provides a quick preview without navigating away from the current view.
 * Supports increment/decrement actions for requirement quantities.
 * @example
 * <QuickViewPopup
 *   ship={selectedShip}
 *   isOpen={isPopupOpen}
 *   onClose={() => setPopupOpen(false)}
 *   onIncrement={handleIncrement}
 *   onDecrement={handleDecrement}
 * />
 */

import React from 'react';
import { Ship } from '../../../types/ships';
import ShipHeader from '../../molecules/ShipHeader/ShipHeader';
import RequirementItem from '../../molecules/RequirementItem/RequirementItem';
import Card from '../../molecules/Card/Card';
import Icon from '../../atoms/Icon/Icon';
import './QuickViewPopup.css';

/**
 * Props for the QuickViewPopup component
 * @interface QuickViewPopupProps
 */
interface QuickViewPopupProps {
    /** The ship data to display */
    ship: Ship;
    /** Whether the popup is currently open */
    isOpen: boolean;
    /** Callback function when the popup is closed */
    onClose: () => void;
    /** Callback function when a requirement's quantity is incremented */
    onIncrement?: (item: string) => void;
    /** Callback function when a requirement's quantity is decremented */
    onDecrement?: (item: string) => void;
    /** Additional CSS class names */
    className?: string;
}

/**
 * QuickViewPopup Component
 * 
 * A modal dialog that shows a summary of a ship's requirements.
 * Sorts requirements to show incomplete items first and supports quantity adjustments.
 * Closes when clicking outside the popup or on the close button.
 * 
 * @param {QuickViewPopupProps} props - Component props
 * @returns {JSX.Element | null} The rendered quick view popup or null if not open
 */
const QuickViewPopup: React.FC<QuickViewPopupProps> = ({
    ship,
    isOpen,
    onClose,
    onIncrement,
    onDecrement,
    className = '',
}) => {
    if (!isOpen) return null;

    // Sort requirements to show incomplete items first, then sort alphabetically
    const sortedRequirements = [...ship.requirements].sort((a, b) => {
        // Incomplete items first
        const aComplete = (a.collected || 0) >= a.quantity;
        const bComplete = (b.collected || 0) >= b.quantity;
        if (aComplete !== bComplete) return aComplete ? 1 : -1;
        // Then alphabetically
        return a.item.localeCompare(b.item);
    });

    return (
        <div className={`quick-view-popup-overlay ${className}`} onClick={onClose}>
            <Card className="quick-view-popup" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose}>
                    <Icon name="x" />
                </button>

                <ShipHeader ship={ship} showBackButton={false} />

                <div className="quick-view-content">
                    <div className="requirements-section">
                        <h4>Requirements</h4>
                        <div className="requirements-list">
                            {sortedRequirements.map((requirement, index) => (
                                <RequirementItem
                                    key={`${requirement.item}-${index}`}
                                    requirement={requirement}
                                    onIncrement={onIncrement}
                                    onDecrement={onDecrement}
                                    showActions={!!onIncrement && !!onDecrement}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default QuickViewPopup;
