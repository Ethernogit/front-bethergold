// Printed user guides (PDF) served from public/manuales/ and listed under Help › Manuales.

export interface UserManual {
    id: string;
    title: string;
    /** Who the guide is for, as printed on its cover (e.g. "Para todos"). */
    audience: string;
    /** One short line about what the guide covers. */
    summary: string;
    /** File name inside public/manuales/. */
    file: string;
    pages: number;
    /** Last update as 'YYYY-MM-DD'. Also busts the 4 h static-file cache on Vercel. */
    updated: string;
    /** Only shown when the organization has this feature flag on (settings.features). */
    feature?: string;
}
