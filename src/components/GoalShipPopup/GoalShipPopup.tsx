import { FC } from 'react';
import './GoalShipPopup.css';

interface GoalShipPopupProps {
    isOpen: boolean;
    onClose: () => void;
}

const GoalShipPopup: FC<GoalShipPopupProps> = ({ isOpen, onClose }) => {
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
                    {/* Content will be added in the next phase */}
                    <p>Goal ship selection will be implemented in the next phase.</p>
                </div>
            </div>
        </div>
    );
};

export default GoalShipPopup;
