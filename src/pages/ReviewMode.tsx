import React, { useState, useEffect } from 'react';
import { useStudies } from '../context/StudyContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
import type { Dimension } from '../types/study';

const ReviewMode: React.FC = () => {
    const { studies, loading, updateStudyDecision } = useStudies();
    const navigate = useNavigate();

    // Filter for uncertain studies
    const uncertainStudies = studies.filter(s => s.decision === 'uncertain');
    const [currentIndex, setCurrentIndex] = useState(0);

    const currentStudy = uncertainStudies[currentIndex];

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (!currentStudy) return;

            if (e.key.toLowerCase() === 'i') {
                updateStudyDecision(currentStudy.study_id, 'include');
                // Auto advance is tricky because the list shrinks. 
                // But since we filter by 'uncertain', updating it removes it from the list.
                // So we stay at the same index (which will be the next item).
            } else if (e.key.toLowerCase() === 'e') {
                updateStudyDecision(currentStudy.study_id, 'exclude');
            } else if (e.key === 'ArrowRight') {
                setCurrentIndex(prev => Math.min(prev + 1, uncertainStudies.length - 1));
            } else if (e.key === 'ArrowLeft') {
                setCurrentIndex(prev => Math.max(0, prev - 1));
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [currentStudy, updateStudyDecision, uncertainStudies.length]);

    if (loading) return <div className="p-8">Loading...</div>;

    if (uncertainStudies.length === 0) {
        return (
            <div className="p-8 text-center">
                <div className="inline-flex p-4 bg-green-100 rounded-full text-green-600 mb-4">
                    <CheckCircle size={48} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">All Caught Up!</h2>
                <p className="text-gray-600 mt-2">No uncertain studies remaining to review.</p>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="mt-6 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (!currentStudy) return <div>Loading...</div>;

    const getDecisionColor = (decision: string) => {
        switch (decision) {
            case 'include': return 'bg-green-100 text-green-700 border-green-200';
            case 'exclude': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        }
    };

    const DimensionCard = ({ title, data }: { title: string, data: Dimension }) => (
        <div className={`p-4 rounded-lg border ${getDecisionColor(data.decision)} bg-opacity-50`}>
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold capitalize">{title.replace('_', ' ')}</h3>
                <span className="text-sm font-medium uppercase">{data.decision}</span>
            </div>

            <div className="space-y-2 text-sm">
                {data.triggered_inclusion.length > 0 && (
                    <div>
                        <span className="font-semibold">Inclusion:</span>
                        <ul className="list-disc list-inside ml-2">
                            {data.triggered_inclusion.map((inc, i) => (
                                <li key={i}>{inc}</li>
                            ))}
                        </ul>
                    </div>
                )}
                {data.triggered_exclusion.length > 0 && (
                    <div>
                        <span className="font-semibold">Exclusion:</span>
                        <ul className="list-disc list-inside ml-2">
                            {data.triggered_exclusion.map((exc, i) => (
                                <li key={i}>{exc}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center space-x-2 text-gray-500 hover:text-gray-800"
                >
                    <ArrowLeft size={18} />
                    <span>Exit Review</span>
                </button>
                <div className="text-sm text-gray-500">
                    {currentIndex + 1} of {uncertainStudies.length} Uncertain Studies
                </div>
            </div>

            <div className="flex-1 flex gap-6 overflow-hidden">
                {/* Main Content */}
                <div className="flex-1 overflow-auto space-y-6 pb-20">
                    <div className="bg-white rounded-xl shadow-sm border p-6">
                        <span className="text-sm font-mono text-gray-500">{currentStudy.study_id}</span>
                        <h1 className="text-2xl font-bold text-gray-900 mt-2">{currentStudy.title}</h1>

                        <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                            <h3 className="font-semibold text-gray-700 mb-2">Automated Rationale</h3>
                            <p className="text-gray-600">{currentStudy.rationale}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(currentStudy.dimensions).map(([key, value]) => (
                            <DimensionCard key={key} title={key} data={value} />
                        ))}
                    </div>
                </div>

                {/* Action Panel */}
                <div className="w-64 flex flex-col space-y-4">
                    <div className="bg-white rounded-xl shadow-sm border p-4 space-y-3">
                        <h3 className="font-semibold text-gray-800">Make Decision</h3>
                        <button
                            onClick={() => updateStudyDecision(currentStudy.study_id, 'include')}
                            className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center space-x-2 shadow-sm"
                            title="Press 'I'"
                        >
                            <CheckCircle size={20} />
                            <span>Include (I)</span>
                        </button>
                        <button
                            onClick={() => updateStudyDecision(currentStudy.study_id, 'exclude')}
                            className="w-full py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center space-x-2 shadow-sm"
                            title="Press 'E'"
                        >
                            <XCircle size={20} />
                            <span>Exclude (E)</span>
                        </button>
                        <button
                            onClick={() => {
                                // Skip/Next
                                setCurrentIndex(prev => Math.min(prev + 1, uncertainStudies.length - 1));
                            }}
                            className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center justify-center space-x-2"
                            title="Press 'Right Arrow'"
                        >
                            <ChevronRight size={20} />
                            <span>Skip (→)</span>
                        </button>
                    </div>

                    <div className="bg-blue-50 rounded-xl border border-blue-100 p-4 text-sm text-blue-800">
                        <p className="font-semibold mb-1">Keyboard Shortcuts</p>
                        <ul className="space-y-1">
                            <li><span className="font-mono bg-blue-100 px-1 rounded">I</span> - Include</li>
                            <li><span className="font-mono bg-blue-100 px-1 rounded">E</span> - Exclude</li>
                            <li><span className="font-mono bg-blue-100 px-1 rounded">→</span> - Skip</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewMode;
