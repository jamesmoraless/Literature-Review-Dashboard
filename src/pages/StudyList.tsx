import React, { useState, useMemo, useEffect } from 'react';
import { useStudies } from '../context/StudyContext';
import { Link } from 'react-router-dom';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Decision } from '../types/study';

const ITEMS_PER_PAGE = 50;

const StudyList: React.FC = () => {
    const { studies, loading, error, updateStudyDecision } = useStudies();
    const [searchTerm, setSearchTerm] = useState('');
    const [decisionFilter, setDecisionFilter] = useState<Decision | 'all'>('all');
    const [currentPage, setCurrentPage] = useState(1);

    const filteredStudies = useMemo(() => {
        return studies.filter(study => {
            const matchesSearch = study.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                study.study_id.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesDecision = decisionFilter === 'all' || study.decision === decisionFilter;
            return matchesSearch && matchesDecision;
        });
    }, [studies, searchTerm, decisionFilter]);

    const totalPages = Math.ceil(filteredStudies.length / ITEMS_PER_PAGE);
    const paginatedStudies = filteredStudies.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, decisionFilter]);

    if (loading) return <div className="p-8">Loading...</div>;
    if (error) return <div className="p-8 text-red-500">{error}</div>;

    return (
        <div className="h-full flex flex-col space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Studies ({filteredStudies.length})</h1>

                <div className="flex space-x-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search title or ID..."
                            className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <select
                            className="pl-10 pr-8 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary appearance-none bg-white"
                            value={decisionFilter}
                            onChange={(e) => setDecisionFilter(e.target.value as Decision | 'all')}
                        >
                            <option value="all">All Decisions</option>
                            <option value="include">Include</option>
                            <option value="exclude">Exclude</option>
                            <option value="uncertain">Uncertain</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-auto space-y-4 pb-4">
                {paginatedStudies.length > 0 ? (
                    paginatedStudies.map((study) => (
                        <div key={study.study_id} className="bg-white rounded-lg border hover:shadow-md transition-shadow">
                            <Link
                                to={`/study/${encodeURIComponent(study.study_id)}`}
                                className="block p-4"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="text-xs font-mono text-gray-500">{study.study_id}</span>
                                        <h3 className="font-semibold text-gray-800 line-clamp-1">{study.title}</h3>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                    ${study.decision === 'include' ? 'bg-green-100 text-green-700' :
                                            study.decision === 'exclude' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'}`}>
                                        {study.decision}
                                    </span>
                                </div>
                                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                                    <span>Confidence: {(study.confidence * 100).toFixed(0)}%</span>
                                    <span className="truncate max-w-md">{study.rationale}</span>
                                </div>
                            </Link>

                            <div className="px-4 pb-4 flex space-x-2">
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        updateStudyDecision(study.study_id, 'include');
                                    }}
                                    className={`px-3 py-1 text-xs rounded border transition-colors ${study.decision === 'include' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 hover:bg-green-50'}`}
                                >
                                    Include
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        updateStudyDecision(study.study_id, 'exclude');
                                    }}
                                    className={`px-3 py-1 text-xs rounded border transition-colors ${study.decision === 'exclude' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-600 hover:bg-red-50'}`}
                                >
                                    Exclude
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        updateStudyDecision(study.study_id, 'uncertain');
                                    }}
                                    className={`px-3 py-1 text-xs rounded border transition-colors ${study.decision === 'uncertain' ? 'bg-yellow-500 text-white border-yellow-500' : 'bg-white text-gray-600 hover:bg-yellow-50'}`}
                                >
                                    Uncertain
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="flex items-center justify-center h-64 text-gray-500">
                        No studies found matching your filters.
                    </div>
                )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-4 pt-4 border-t">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <span className="text-sm text-gray-600">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default StudyList;
