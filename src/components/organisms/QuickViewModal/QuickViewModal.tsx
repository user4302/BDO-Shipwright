import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/atoms/ProgressBar';
import './QuickViewModal.css';

export interface ShipRequirement {
    id: string;
    name: string;
    completed: boolean;
    progress: number;
    completedCount: number;
    totalCount: number;
}

interface QuickViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    requirements: ShipRequirement[];
    title?: string;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
    isOpen,
    onClose,
    requirements,
    title = 'Quick View',
}) => {
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <div className="quick-view-modal">
                <div className="requirements-list">
                    {requirements.map((requirement) => (
                        <div key={requirement.id} className="requirement-item">
                            <div className="requirement-header">
                                <h4>{requirement.name}</h4>
                                <span className={`status-badge ${requirement.completed ? 'completed' : 'in-progress'}`}>
                                    {requirement.completed ? 'Completed' : 'In Progress'}
                                </span>
                            </div>

                            <div className="progress-container">
                                <ProgressBar progress={requirement.progress} />
                                <div className="progress-text">
                                    {requirement.completedCount} / {requirement.totalCount} completed
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="modal-actions">
                    <button className="btn btn-primary" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default QuickViewModal;
