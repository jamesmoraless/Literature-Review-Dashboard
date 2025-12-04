export type Decision = "include" | "exclude" | "uncertain";

export interface Dimension {
    decision: Decision;
    triggered_inclusion: string[];
    triggered_exclusion: string[];
    confidence: number;
}

export interface StudyDimensions {
    study_characteristics: Dimension;
    population: Dimension;
    intervention_exposure: Dimension;
    comparator_context: Dimension;
    outcome: Dimension;
}

export interface Study {
    study_id: string;
    title: string;
    decision: Decision;
    confidence: number;
    rationale: string;
    dimensions: StudyDimensions;
}
