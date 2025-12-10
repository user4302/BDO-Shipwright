// src/components/features/ships/ProcessingContent.tsx
import React from 'react';
import { MaterialRequirement } from '../../../types/ships';
import QuantityButton from '../../atoms/QuantityButton/QuantityButton';
import './ProcessingContent.css';

interface ProcessingContentProps {
    materials: MaterialRequirement[];
    onIncrement: (materialId: string) => void;
    onDecrement: (materialId: string) => void;
    onSave: () => void;
}

export const ProcessingContent: React.FC<ProcessingContentProps> = ({
    materials,
    onIncrement,
    onDecrement,
    onSave,
}) => {
    return (
        <div className="processing-content">
            <div className="materials-grid">
                {materials.map((material) => (
                    <div key={material.id} className="material-card">
                        <div className="material-info">
                            <h4>{material.name}</h4>
                            <p>Required: {material.required}</p>
                        </div>
                        <div className="material-actions">
                            <QuantityButton
                                onDecrement={() => onDecrement(material.id)}
                                onIncrement={() => onIncrement(material.id)}
                                quantity={material.collected || 0}
                            />
                        </div>
                    </div>
                ))}
            </div>
            <div className="modal-actions">
                <button className="save-button" onClick={onSave}>
                    Save Changes
                </button>
            </div>
        </div>
    );
};

export default ProcessingContent;