import React, { useState, useMemo, useContext } from 'react';
import { Modal } from "../../atoms/Modal/Modal";
import { Ship } from '../../../types/ships';
import { useShipContext } from '../../../context/ShipContext';
import Button from '../../atoms/Button/Button';
import ShipContext from '../../../context/ShipContext';
import './QuickViewModal.css';

/**
 * Represents a ship being tracked with its collected requirements
 * @property {number} id - The unique identifier of the ship
 * @property {Array<{item: string, collected: number}>} requirements - List of requirements with collected counts
 */
interface TrackedShip {
    id: number;
    requirements: Array<{
        item: string;
        collected: number;
    }>;
}

/**
 * Props for the QuickViewModal component
 * @property {boolean} isOpen - Controls the visibility of the modal
 * @property {() => void} onClose - Callback when the modal is closed
 * @property {Ship[]} ships - List of available ships
 * @property {(shipId: number) => void} onSelectShip - Callback when a ship is selected
 * @property {(shipId: number, itemName: string) => void} onIncrement - Callback to increment item count
 * @property {(shipId: number, itemName: string) => void} onDecrement - Callback to decrement item count
 * @property {number | null} [currentQuickViewShipId=null] - Currently selected ship ID (optional)
 * @property {TrackedShip[]} [trackedShips=[]] - List of tracked ships with their progress (optional)
 */
interface QuickViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    ships: Ship[];
    onSelectShip: (shipId: number) => void;
    currentQuickViewShipId?: number | null;
    trackedShips?: TrackedShip[];
}

/**
 * A modal component for quickly viewing and updating ship building progress
 * 
 * @component
 * @example
 * ```tsx
 * <QuickViewModal
 *   isOpen={isModalOpen}
 *   onClose={() => setIsModalOpen(false)}
 *   ships={shipsList}
 *   onSelectShip={handleShipSelect}
 *   onDecrement={handleDecrement}
 *   currentQuickViewShipId={selectedShipId}
 *   trackedShips={trackedShips}
 * />
 * ```
 * 
 * @param {QuickViewModalProps} props - The component props
 * @returns {React.ReactElement | null} The modal component or null if not open
 */
const QuickViewModal: React.FC<QuickViewModalProps> = ({
    isOpen,
    onClose,
    ships,
    onSelectShip,
    currentQuickViewShipId = null,
    trackedShips = []
}) => {
    const context = useContext(ShipContext);

    if (!context) {
        throw new Error('useContext(ShipContext) must be used within a ShipProvider');
    }

    const { handleItemIncrement, handleItemDecrement } = useShipContext();
    // Track the currently selected ship ID in local state
    const [selectedShipId, setSelectedShipId] = useState<number | null>(currentQuickViewShipId);

    // Memoize the selected ship to avoid recalculating on every render
    const selectedShip = useMemo(() =>
        ships.find(ship => ship.id === selectedShipId) || null,
        [ships, selectedShipId]
    );

    /**
     * Handles ship selection from the dropdown
     * @param {React.ChangeEvent<HTMLSelectElement>} e - The change event from the select element
     */
    const handleSelectShip = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newShipId = parseInt(e.target.value, 10);
        if (!isNaN(newShipId)) {
            setSelectedShipId(newShipId);
            onSelectShip(newShipId);
        }
    };

    // Don't render anything if the modal is closed
    if (!isOpen) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Quick View"
            size="lg"
            aria-label="Quick view for ship building progress"
        >
            <div className="quick-view-modal">
                {/* Ship selection dropdown */}
                <div className="ship-selector">
                    <label htmlFor="ship-select" className="sr-only">Select a ship</label>
                    <select
                        id="ship-select"
                        value={selectedShipId ?? ''}
                        onChange={handleSelectShip}
                        className="ship-dropdown"
                        aria-label="Select a ship to view requirements"
                    >
                        <option value="">-- Select a ship --</option>
                        {ships.map(ship => (
                            <option key={ship.id} value={ship.id}>
                                {ship.ship_name}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedShip && (
                    <div className="ship-requirements-preview" aria-live="polite">
                        <h3 className="requirements-heading">Requirements for {selectedShip.ship_name}</h3>
                        <div className="quick-view-requirements-list" role="list">
                            {selectedShip.requirements
                                // Map each requirement to include tracking data and progress information
                                .map(req => {
                                    // Find the tracked ship and its corresponding requirement
                                    const trackedShip = trackedShips.find(s => s.id === selectedShip.id);
                                    const trackedReq = trackedShip?.requirements?.find(r => r.item === req.item);

                                    // Calculate progress metrics
                                    const collected = trackedReq?.collected || 0;
                                    const isComplete = collected >= req.quantity;
                                    const progress = Math.min(100, (collected / req.quantity) * 100);
                                    const progressText = `${collected} / ${req.quantity} (${progress.toFixed(1)}%)`;

                                    return {
                                        ...req,
                                        isComplete,
                                        progress,
                                        progressText,
                                        collected
                                    };
                                })
                                // Sort requirements: incomplete first, then by name
                                .sort((a, b) => {
                                    if (a.isComplete !== b.isComplete) {
                                        return a.isComplete ? 1 : -1;
                                    }
                                    return a.item.localeCompare(b.item);
                                })
                                // Render each requirement item
                                .map((req, idx) => (
                                    <div
                                        key={`${selectedShip.id}-${req.item}-${idx}`}
                                        className={`quick-view-requirement-item ${req.isComplete ? 'completed' : ''}`}
                                        role="listitem"
                                        aria-label={`${req.item}: ${req.progressText}`}
                                    >
                                        <div className="quick-view-requirement-name">
                                            <span className="item-name">{req.item}</span>
                                            <span className="item-quantity" aria-hidden="true">× {req.quantity}</span>
                                        </div>
                                        <div className="quick-view-requirement-progress">
                                            <div
                                                className="quick-view-progress-bar"
                                                role="progressbar"
                                                aria-valuenow={Math.round(req.progress)}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-valuetext={req.progressText}
                                            >
                                                <div
                                                    className="quick-view-progress-fill"
                                                    style={{
                                                        width: `${req.progress}%`,
                                                        backgroundColor: req.isComplete ? '#2ecc71' : '#3498db'
                                                    }}
                                                    aria-hidden="true"
                                                />
                                                <span className="quick-view-progress-text">
                                                    {req.progressText}
                                                </span>
                                            </div>
                                            <div className="quick-view-requirement-actions">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="quantity-btn"
                                                    onClick={(e: React.MouseEvent) => {
                                                        e.stopPropagation();
                                                        handleItemDecrement(selectedShip.id, req.item);
                                                    }}
                                                    disabled={!req.collected}
                                                    type="button"
                                                    aria-label={`Decrease ${req.item} count`}
                                                >
                                                    -
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="quantity-btn"
                                                    onClick={(e: React.MouseEvent) => {
                                                        e.stopPropagation();
                                                        handleItemIncrement(selectedShip.id, req.item);
                                                    }}
                                                    type="button"
                                                    aria-label={`Increase ${req.item} count`}
                                                >
                                                    +
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default QuickViewModal;
