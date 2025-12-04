import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Study } from '../types/study';
import screeningResults from '../../screening_results.json';

interface StudyContextType {
    studies: Study[];
    loading: boolean;
    error: string | null;
    updateStudyDecision: (id: string, decision: 'include' | 'exclude' | 'uncertain') => void;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export const StudyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [studies, setStudies] = useState<Study[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            const savedData = localStorage.getItem('screening_studies');
            if (savedData) {
                setStudies(JSON.parse(savedData));
                setLoading(false);
            } else {
                // In a real app, this might be an API call. 
                // For now, we import the JSON directly.
                // Casting to unknown first to avoid strict type mismatch if JSON has extra fields, 
                // but ideally we validate it.
                setStudies(screeningResults as unknown as Study[]);
                setLoading(false);
            }
        } catch (err) {
            setError("Failed to load study data.");
            setLoading(false);
            console.error(err);
        }
    }, []);

    const updateStudyDecision = (id: string, decision: 'include' | 'exclude' | 'uncertain') => {
        setStudies(prevStudies => {
            const newStudies = prevStudies.map(study =>
                study.study_id === id ? { ...study, decision } : study
            );
            localStorage.setItem('screening_studies', JSON.stringify(newStudies));
            return newStudies;
        });
    };

    return (
        <StudyContext.Provider value={{ studies, loading, error, updateStudyDecision }}>
            {children}
        </StudyContext.Provider>
    );
};

export const useStudies = () => {
    const context = useContext(StudyContext);
    if (context === undefined) {
        throw new Error('useStudies must be used within a StudyProvider');
    }
    return context;
};
