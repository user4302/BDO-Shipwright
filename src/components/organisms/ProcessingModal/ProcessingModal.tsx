import React, { useState, useCallback } from 'react';
import { Modal } from '@/components/ui/Modal';
import { MaterialCard } from '@/components/molecules/MaterialCard';
import './ProcessingModal.css';

export interface ProcessingMaterial {
    id: string;
    name: string;
    quantity: number;
    totalNeeded: number;
    collected: number;
    processingType?: string;
    notes?: string;
}

interface ProcessingModalProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    requiredQuantity: number;
    materials: ProcessingMaterial[];
    onSave: (materials: ProcessingMaterial[]) => void;
}

export const ProcessingModal: React.FC<ProcessingModalProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials: initialMaterials,
    onSave,
}) => {
    const [materials, setMaterials] = useState<ProcessingMaterial[]>(initialMaterials);

    const handleIncrement = useCallback((materialId: string) => {
        setMaterials(prev =>
            prev.map(mat =>
                mat.id === materialId
                    ? { ...mat, collected: Math.min(mat.collected + 1, mat.totalNeeded) }
                    : mat
            )
        );
    }, []);

    const handleDecrement = useCallback((materialId: string) => {
        setMaterials(prev =>
            prev.map(mat =>
                mat.id === materialId
                    ? { ...mat, collected: Math.max(0, mat.collected - 1) }
                    : mat
            )
        );
    }, []);

    const handleSave = useCallback(() => {
        onSave(materials);
        onClose();
    }, [materials, onSave, onClose]);

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Processing: ${itemName} (x${requiredQuantity})`}>
            <div className="processing-modal">
                <div className="materials-grid">
                    {materials.map((material) => (
                        <MaterialCard
                            key={material.id}
                            name={material.name}
                            quantity={material.quantity}
                            totalNeeded={material.totalNeeded}
                            collected={material.collected}
                            processingType={material.processingType}
                            notes={material.notes}
                            onIncrement={() => handleIncrement(material.id)}
                            onDecrement={() => handleDecrement(material.id)}
                        />
                    ))}
                </div>

                <div className="modal-actions">
                    <button className="btn btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="btn btn-primary" onClick={handleSave}>
                        Save Changes
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default ProcessingModal;
