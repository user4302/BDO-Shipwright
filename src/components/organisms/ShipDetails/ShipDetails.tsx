/**
 * @fileoverview Ship Details Component
 * @component ShipDetails
 * @description Displays detailed information about a ship including its requirements.
 * Provides functionality to track progress on material collection for ship construction.
 * Organizes requirements with completed items at the bottom and supports increment/decrement actions.
 * @example
 * <ShipDetails
 *   ship={shipData}
 *   onBack={() => navigateBack()}
 *   onIncrement={handleIncrement}
 *   onDecrement={handleDecrement}
 *   showActions={true}
 * />
 */

import React from 'react';
import { Ship } from '../../../types/ships';
import { useShipContext } from '../../../context/ShipContext';
import ShipHeader from '../../molecules/ShipHeader/ShipHeader';
import RequirementItem from '../../molecules/RequirementItem/RequirementItem';
import Card from '../../molecules/Card/Card';
import './ShipDetails.css';

/**
 * Props for the ShipDetails component
 * @interface ShipDetailsProps
 */
interface ShipDetailsProps {
    /** The ship data to display */
    ship: Ship;
    /** Callback function when the back button is clicked */
    onBack?: () => void;
    /** Callback function when a requirement's quantity is incremented */
    /** Whether to show action buttons for increment/decrement */
    showActions?: boolean;
    /** Additional CSS class names */
    className?: string;
}

/**
 * ShipDetails Component
 * 
 * Displays detailed ship information including a header and a list of requirements.
 * Sorts requirements to show incomplete items first, followed by completed ones.
 * 
 * @param {ShipDetailsProps} props - Component props
 * @returns {JSX.Element} The rendered ship details component
 */
const ShipDetails: React.FC<ShipDetailsProps> = ({
    ship: initialShip,
    onBack,
    showActions = true,
    className = ''
}) => {
    // Get the latest ship data and handlers from context
    const context = useShipContext();
    if (!context) {
        throw new Error('ShipDetails must be used within a ShipProvider');
    }

    const { ships } = context;

    // Find the current ship in the context to ensure we have the latest data
    const ship = ships.find(s => s.id === initialShip.id) || initialShip;

    // Sort requirements to show incomplete items first, then sort alphabetically
    const sortedRequirements = [...ship.requirements].sort((a, b) => {
        // Incomplete items first
        const aComplete = (a.collected || 0) >= a.quantity;
        const bComplete = (b.collected || 0) >= b.quantity;
        if (aComplete !== bComplete) return aComplete ? 1 : -1;
        // Then alphabetically
        return a.item.localeCompare(b.item);
    });

    // Handle increment action - matches RequirementItem's expected signature
    const handleIncrementClick = (itemName: string) => {
        if (context.handleItemIncrement) {
            context.handleItemIncrement(ship.id, itemName);
        }
    };

    // Handle decrement action - matches RequirementItem's expected signature
    const handleDecrementClick = (itemName: string) => {
        if (context.handleItemDecrement) {
            context.handleItemDecrement(ship.id, itemName);
        }
    };

    return (
        <div className={`ship-details ${className}`}>
            <ShipHeader
                ship={ship}
                onBack={onBack}
                showBackButton={!!onBack}
            />

            <Card className="requirements-card">
                <h3>Requirements</h3>
                <div className="requirements-list">
                    {sortedRequirements.map((requirement, index) => (
                        <RequirementItem
                            key={`${requirement.item}-${index}`}
                            requirement={requirement}
                            onIncrement={showActions ? () => handleIncrementClick(requirement.item) : undefined}
                            onDecrement={showActions ? () => handleDecrementClick(requirement.item) : undefined}
                            showActions={showActions}
                        />
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default ShipDetails;
