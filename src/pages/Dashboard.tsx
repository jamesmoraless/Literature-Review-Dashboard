import React from 'react';
import { useStudies } from '../context/StudyContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { CheckCircle, XCircle, HelpCircle, FileText, Download } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { studies, loading, error } = useStudies();

    if (loading) return <div className="p-8">Loading studies...</div>;
    if (error) return <div className="p-8 text-red-500">{error}</div>;

    const handleExportJSON = () => {
        const dataStr = JSON.stringify(studies, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "screening_results_export.json";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportCSV = () => {
        // Simple CSV export of main fields
        const headers = ["study_id", "title", "decision", "confidence", "rationale"];
        const csvContent = [
            headers.join(","),
            ...studies.map(s => {
                const row = [
                    s.study_id,
                    `"${s.title.replace(/"/g, '""')}"`, // Escape quotes
                    s.decision,
                    s.confidence,
                    `"${s.rationale.replace(/"/g, '""')}"`
                ];
                return row.join(",");
            })
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "screening_results_export.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const totalStudies = studies.length;
    const included = studies.filter(s => s.decision === 'include').length;
    const excluded = studies.filter(s => s.decision === 'exclude').length;
    const uncertain = studies.filter(s => s.decision === 'uncertain').length;

    const data = [
        { name: 'Included', value: included, color: '#22c55e' },
        { name: 'Excluded', value: excluded, color: '#ef4444' },
        { name: 'Uncertain', value: uncertain, color: '#eab308' },
    ];

    // Calculate exclusion reasons (simplified for now, just counting top level rationale keywords or dimensions)
    // For a real app, we'd parse the rationale or triggered_exclusion arrays more robustly.
    const exclusionReasons = studies
        .filter(s => s.decision === 'exclude')
        .reduce((acc, study) => {
            // Check dimensions for triggered exclusions
            Object.values(study.dimensions).forEach(dim => {
                dim.triggered_exclusion.forEach((reason: string) => {
                    acc[reason] = (acc[reason] || 0) + 1;
                });
            });
            return acc;
        }, {} as Record<string, number>);

    const exclusionData = Object.entries(exclusionReasons)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5); // Top 5 reasons

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
                <div className="flex space-x-2">
                    <button
                        onClick={handleExportJSON}
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        <Download size={18} />
                        <span>Export JSON</span>
                    </button>
                    <button
                        onClick={handleExportCSV}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <Download size={18} />
                        <span>Export CSV</span>
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                        <FileText size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Studies</p>
                        <p className="text-2xl font-bold">{totalStudies}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border flex items-center space-x-4">
                    <div className="p-3 bg-green-100 rounded-full text-green-600">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Included</p>
                        <p className="text-2xl font-bold">{included}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border flex items-center space-x-4">
                    <div className="p-3 bg-red-100 rounded-full text-red-600">
                        <XCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Excluded</p>
                        <p className="text-2xl font-bold">{excluded}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border flex items-center space-x-4">
                    <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
                        <HelpCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Uncertain</p>
                        <p className="text-2xl font-bold">{uncertain}</p>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                    <h2 className="text-lg font-semibold mb-4">Screening Decisions</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border">
                    <h2 className="text-lg font-semibold mb-4">Top Exclusion Reasons</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={exclusionData} layout="vertical" margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="value" fill="#ef4444" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
