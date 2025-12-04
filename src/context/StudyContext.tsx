import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Study } from '../types/study';
import screeningResults from '../../screening_results.json';

interface StudyContextType {
    studies: Study[];
    loading: boolean;
    error: string | null;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export const StudyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [studies, setStudies] = useState<Study[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            // In a real app, this might be an API call. 
            // For now, we import the JSON directly.
            // Casting to unknown first to avoid strict type mismatch if JSON has extra fields, 
            // but ideally we validate it.
            setStudies(screeningResults as unknown as Study[]);
            setLoading(false);
        } catch (err) {
            setError("Failed to load study data.");
            setLoading(false);
            console.error(err);
        }
    }, []);

    return (
        <StudyContext.Provider value={{ studies, loading, error }}>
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
