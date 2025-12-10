// src/components/features/ships/ProcessingContent.tsx
import React from 'react';
import { ProcessingMaterial } from './types';
import QuantityButton from '../../atoms/QuantityButton/QuantityButton';
import Button from '../../atoms/Button/Button';
import './ProcessingContent.css';

interface ProcessingContentProps {
    materials: ProcessingMaterial[];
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
                            <p>Required: {material.totalNeeded}</p>
                        </div>
                        <div className="material-actions">
                            <div className="quantity-controls">
                                <QuantityButton
                                    type="decrement"
                                    onClick={() => onDecrement(material.id)}
                                    disabled={!material.collected}
                                    className="quantity-decrement"
                                />
                                <span className="quantity-display">
                                    {material.collected || 0}
                                </span>
                                <QuantityButton
                                    type="increment"
                                    onClick={() => onIncrement(material.id)}
                                    disabled={material.collected >= material.totalNeeded}
                                    className="quantity-increment"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="modal-actions">
                <Button
                    variant="primary"
                    size="md"
                    onClick={onSave}
                    className="save-button"
                >
                    Save Changes
                </Button>
            </div>
        </div>
    );
};

export default ProcessingContent;