import React from 'react';
import './ProcessingPopup.css';

interface ProcessingMaterial {
    name: string;
    quantity: number;
    totalNeeded: number;
}

interface ProcessingPopupProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    requiredQuantity: number;
    materials: ProcessingMaterial[];
}

const ProcessingPopup: React.FC<ProcessingPopupProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials
}) => {
    if (!isOpen) return null;

    return (
        <div className="processing-popup-overlay" onClick={onClose}>
            <div className="processing-popup" onClick={e => e.stopPropagation()}>
                <div className="processing-popup-header">
                    <h3>Processing: {itemName} x{requiredQuantity}</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="materials-list">
                    <h4>Required Materials:</h4>
                    <ul>
                        {materials.map((material, index) => (
                            <li key={index} className="material-item">
                                <span className="material-name">{material.name}</span>
                                <span className="material-quantity">
                                    {material.quantity} × {requiredQuantity} = {material.totalNeeded}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ProcessingPopup;
