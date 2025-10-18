
export enum Verdict {
    Compliant = 'Compliant',
    PotentialIssues = 'Potential Issues',
    Violation = 'Violation',
}

export interface Finding {
    law: string;
    article: string;
    issue: string;
    recommendation: string;
}

export interface AnalysisResponse {
    verdict: Verdict;
    findings: Finding[];
    summary: string;
}