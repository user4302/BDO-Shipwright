import React, { useState, useMemo } from 'react';
import { Modal } from "../../atoms/Modal/Modal";
import { Ship } from '@/types/ships';
import Button from '../../atoms/Button/Button';
import './QuickViewModal.css';

interface TrackedShip {
    id: number;
    requirements: Array<{
        item: string;
        collected: number;
    }>;
}

interface QuickViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    ships: Ship[];
    onSelectShip: (shipId: number) => void;
    onIncrement: (shipId: number, itemName: string) => void;
    onDecrement: (shipId: number, itemName: string) => void;
    currentQuickViewShipId?: number | null;
    trackedShips?: TrackedShip[];
}

const QuickViewModal: React.FC<QuickViewModalProps> = ({
    isOpen,
    onClose,
    ships,
    onSelectShip,
    onIncrement,
    onDecrement,
    currentQuickViewShipId = null,
    trackedShips = []
}) => {
    const [selectedShipId, setSelectedShipId] = useState<number | null>(currentQuickViewShipId);

    const selectedShip = useMemo(() =>
        ships.find(ship => ship.id === selectedShipId) || null,
        [ships, selectedShipId]
    );

    const handleSelectShip = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newShipId = parseInt(e.target.value, 10);
        if (!isNaN(newShipId)) {
            setSelectedShipId(newShipId);
            onSelectShip(newShipId);
        }
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Quick View" size="lg">
            <div className="quick-view-modal">
                <div className="ship-selector">
                    <select
                        value={selectedShipId ?? ''}
                        onChange={handleSelectShip}
                        className="ship-dropdown"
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
                    <div className="ship-requirements-preview">
                        <h4>Requirements for {selectedShip.ship_name}</h4>
                        <div className="quick-view-requirements-list">
                            {selectedShip.requirements
                                .map(req => {
                                    const trackedShip = trackedShips.find(s => s.id === selectedShip.id);
                                    const trackedReq = trackedShip?.requirements?.find(r => r.item === req.item);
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
                                .sort((a, b) => {
                                    // Sort by completion status (incomplete first) then by name
                                    if (a.isComplete !== b.isComplete) {
                                        return a.isComplete ? 1 : -1;
                                    }
                                    return a.item.localeCompare(b.item);
                                })
                                .map((req, idx) => (
                                    <div
                                        key={idx}
                                        className={`quick-view-requirement-item ${req.isComplete ? 'completed' : ''}`}
                                    >
                                        <div className="quick-view-requirement-name">
                                            {req.item} <span className="text-muted">× {req.quantity}</span>
                                        </div>
                                        <div className="quick-view-requirement-progress">
                                            <div className="quick-view-progress-bar">
                                                <div
                                                    className="quick-view-progress-fill"
                                                    style={{
                                                        width: `${req.progress}%`,
                                                        backgroundColor: req.isComplete ? '#2ecc71' : '#3498db'
                                                    }}
                                                />
                                                <span className="quick-view-progress-text">{req.progressText}</span>
                                            </div>
                                            <div className="quick-view-requirement-actions">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="quantity-btn"
                                                    onClick={(e: React.MouseEvent) => {
                                                        e.stopPropagation();
                                                        onDecrement(selectedShip.id, req.item);
                                                    }}
                                                    disabled={!req.collected}
                                                    type="button"
                                                >
                                                    -
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="quantity-btn"
                                                    onClick={(e: React.MouseEvent) => {
                                                        e.stopPropagation();
                                                        onIncrement(selectedShip.id, req.item);
                                                    }}
                                                    type="button"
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
