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

import React, { useState, useContext } from 'react';
import { useShipContext } from '../../../context/ShipContext';
import { Ship } from '../../../types/ships';
import ShipHeader from '../../molecules/ShipHeader/ShipHeader';
import RequirementItem from '../../molecules/RequirementItem/RequirementItem';
import Card from '../../molecules/Card/Card';
import ProcessingModal from '../ProcessingModal/ProcessingModal';
import './ShipDetails.css';

interface ShipDetailsProps {
    ship: Ship;
    onBack?: () => void;
    className?: string;
    showActions?: boolean;
}

const ShipDetails: React.FC<ShipDetailsProps> = ({
    ship: initialShip,
    onBack,
    className = '',
    showActions = true
}) => {
    const context = useShipContext();
    const [selectedRequirement, setSelectedRequirement] = useState<Ship['requirements'][0] | null>(null);

    // Get the latest ship data from context
    const ship = context?.ships?.find(s => s.id === initialShip.id) || initialShip;

    // Sort requirements by completion status (incomplete first)
    const sortedRequirements = [...ship.requirements].sort((a, b) => {
        const aComplete = (a.collected || 0) >= a.quantity;
        const bComplete = (b.collected || 0) >= b.quantity;
        return aComplete === bComplete ? 0 : aComplete ? 1 : -1;
    });

    const handleIncrementClick = (itemName: string) => {
        if (context?.handleItemIncrement) {
            context.handleItemIncrement(ship.id, itemName);
        }
    };

    const handleDecrementClick = (itemName: string) => {
        if (context?.handleItemDecrement) {
            context.handleItemDecrement(ship.id, itemName);
        }
    };

    const handleOpenProcessingModal = (requirement: Ship['requirements'][0]) => {
        setSelectedRequirement(requirement);
    };

    const handleSaveProgress = (itemName: string, materials: any[]) => {
        // TODO: Implement save progress logic
        console.log('Saving progress for', itemName, materials);
        setSelectedRequirement(null);
    };

    const getSavedProgress = (itemName: string, materialName: string): number => {
        // TODO: Implement get saved progress logic
        return 0;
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
                            onOpenProcessingModal={handleOpenProcessingModal}
                            showActions={showActions}
                        />
                    ))}
                </div>
            </Card>

            {/* Processing Modal */}
            {selectedRequirement?.processing?.steps && (
                <ProcessingModal
                    isOpen={!!selectedRequirement}
                    onClose={() => setSelectedRequirement(null)}
                    itemName={selectedRequirement.item}
                    requiredQuantity={selectedRequirement.quantity}
                    materials={selectedRequirement.processing.steps.flatMap(step =>
                        step.materials.map(material => ({
                            name: material.name,
                            quantity: material.quantity || 1,
                            totalNeeded: material.quantity || 1,
                            collected: material.collected || 0,
                            processingType: step.type
                        }))
                    )}
                    onSaveProgress={handleSaveProgress}
                    getSavedProgress={getSavedProgress}
                />
            )}
        </div>
    );
};

export default ShipDetails;