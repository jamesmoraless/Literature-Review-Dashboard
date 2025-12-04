import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStudies } from '../context/StudyContext';
import { ArrowLeft, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import type { Dimension } from '../types/study';

const StudyDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { studies, loading, updateStudyDecision } = useStudies();

    const study = studies.find(s => s.study_id === decodeURIComponent(id || ''));

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (!study) return;

            // Ignore if typing in an input
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

            if (e.key.toLowerCase() === 'i') {
                updateStudyDecision(study.study_id, 'include');
            } else if (e.key.toLowerCase() === 'e') {
                updateStudyDecision(study.study_id, 'exclude');
            } else if (e.key.toLowerCase() === 'u') {
                updateStudyDecision(study.study_id, 'uncertain');
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [study, updateStudyDecision]);

    if (loading) return <div className="p-8">Loading...</div>;

    if (!study) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-xl font-bold text-gray-800">Study not found</h2>
                <button
                    onClick={() => navigate('/studies')}
                    className="mt-4 text-primary hover:underline"
                >
                    Back to list
                </button>
            </div>
        );
    }

    const getDecisionColor = (decision: string) => {
        switch (decision) {
            case 'include': return 'bg-green-100 text-green-700 border-green-200';
            case 'exclude': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        }
    };

    const getDecisionIcon = (decision: string) => {
        switch (decision) {
            case 'include': return <CheckCircle size={20} />;
            case 'exclude': return <XCircle size={20} />;
            default: return <HelpCircle size={20} />;
        }
    };

    const DimensionCard = ({ title, data }: { title: string, data: Dimension }) => (
        <div className={`p-4 rounded-lg border ${getDecisionColor(data.decision)} bg-opacity-50`}>
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold capitalize">{title.replace('_', ' ')}</h3>
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium uppercase">{data.decision}</span>
                    {getDecisionIcon(data.decision)}
                </div>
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
                <div className="mt-2 text-xs opacity-75">
                    Confidence: {(data.confidence * 100).toFixed(0)}%
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-12">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-500 hover:text-gray-800 transition-colors"
            >
                <ArrowLeft size={18} />
                <span>Back</span>
            </button>

            <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex justify-between items-start gap-4">
                    <div>
                        <span className="text-sm font-mono text-gray-500">{study.study_id}</span>
                        <h1 className="text-2xl font-bold text-gray-900 mt-1">{study.title}</h1>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className={`px-4 py-2 rounded-full flex items-center space-x-2 border ${getDecisionColor(study.decision)}`}>
                            {getDecisionIcon(study.decision)}
                            <span className="font-bold uppercase">{study.decision}</span>
                        </div>

                        <div className="flex space-x-2">
                            <button
                                onClick={() => updateStudyDecision(study.study_id, 'include')}
                                className={`px-3 py-2 text-sm rounded border transition-colors ${study.decision === 'include' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 hover:bg-green-50'}`}
                                title="Press 'I'"
                            >
                                Include
                            </button>
                            <button
                                onClick={() => updateStudyDecision(study.study_id, 'exclude')}
                                className={`px-3 py-2 text-sm rounded border transition-colors ${study.decision === 'exclude' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-600 hover:bg-red-50'}`}
                                title="Press 'E'"
                            >
                                Exclude
                            </button>
                            <button
                                onClick={() => updateStudyDecision(study.study_id, 'uncertain')}
                                className={`px-3 py-2 text-sm rounded border transition-colors ${study.decision === 'uncertain' ? 'bg-yellow-500 text-white border-yellow-500' : 'bg-white text-gray-600 hover:bg-yellow-50'}`}
                                title="Press 'U'"
                            >
                                Uncertain
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                    <h3 className="font-semibold text-gray-700 mb-2">Overall Rationale</h3>
                    <p className="text-gray-600">{study.rationale}</p>
                    <div className="mt-2 text-sm text-gray-500">
                        Overall Confidence: {(study.confidence * 100).toFixed(0)}%
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(study.dimensions).map(([key, value]) => (
                    <DimensionCard key={key} title={key} data={value} />
                ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-6">
                <h2 className="text-lg font-bold mb-4">Raw JSON Data</h2>
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-xs">
                    {JSON.stringify(study, null, 2)}
                </pre>
            </div>
        </div>
    );
};

export default StudyDetail;
