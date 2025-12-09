import { FC, useState, useMemo } from 'react';
import './GoalShipPopup.css';
import type { Ship } from '@/types/ships';

interface GoalShipPopupProps {
    isOpen: boolean;
    onClose: () => void;
    ships: Ship[];
    onSelectShip: (shipId: number) => void;
    currentGoalShipId?: number | null;
}

const GoalShipPopup: FC<GoalShipPopupProps> = ({
    isOpen,
    onClose,
    ships,
    onSelectShip,
    currentGoalShipId
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedShipId, setSelectedShipId] = useState<number | null>(currentGoalShipId || null);
    const [showConfirm, setShowConfirm] = useState(false);

    const filteredShips = useMemo(() => {
        if (!searchTerm.trim()) return ships;
        const term = searchTerm.toLowerCase();
        return ships.filter(ship =>
            ship.ship_name.toLowerCase().includes(term) ||
            ship.requirements.some(req =>
                req.item.toLowerCase().includes(term) ||
                (req.methods?.some(method =>
                    typeof method === 'string' && method.toLowerCase().includes(term)
                ))
            )
        );
    }, [ships, searchTerm]);

    const handleSelectShip = (ship: Ship) => {
        setSelectedShipId(ship.id);
        setShowConfirm(true);
    };

    const handleConfirmSelection = () => {
        if (selectedShipId !== null) {
            onSelectShip(selectedShipId);
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="goal-popup" onClick={e => e.stopPropagation()}>
                <div className="popup-header">
                    <h3>Set Goal Ship</h3>
                    <button className="close-button" onClick={onClose}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
                <div className="popup-content">
                    <div className="search-container">
                        <i className="bi bi-search"></i>
                        <input
                            type="text"
                            placeholder="Search ships..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                            autoFocus
                        />
                    </div>

                    <div className="ships-list">
                        {filteredShips.map((ship) => (
                            <div
                                key={ship.id}
                                className={`ship-item ${selectedShipId === ship.id ? 'selected' : ''}`}
                                onClick={() => handleSelectShip(ship)}
                            >
                                <div className="ship-name">{ship.ship_name}</div>
                                <div className="ship-requirements">
                                    {ship.requirements.slice(0, 2).map((req, idx) => (
                                        <div key={idx} className="requirement-preview">
                                            {req.item} ×{req.quantity}
                                        </div>
                                    ))}
                                    {ship.requirements.length > 2 && (
                                        <div className="more-items">+{ship.requirements.length - 2} more</div>
                                    )}
                                </div>
                                {selectedShipId === ship.id && (
                                    <div className="checkmark">
                                        <i className="bi bi-check-lg"></i>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {showConfirm && selectedShipId !== null && (
                        <div className="confirmation-dialog">
                            <p>Set <strong>{ships.find(s => s.id === selectedShipId)?.ship_name}</strong> as your goal ship?</p>
                            <div className="confirmation-buttons">
                                <button
                                    className="btn-cancel"
                                    onClick={() => setShowConfirm(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-confirm"
                                    onClick={handleConfirmSelection}
                                >
                                    Set Goal
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GoalShipPopup;
