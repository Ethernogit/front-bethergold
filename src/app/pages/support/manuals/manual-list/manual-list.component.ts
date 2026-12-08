import { Component, computed, inject } from '@angular/core';
import { LoginService } from '../../../../shared/services/auth/login.service';
import { UserManual } from '../../../../shared/interfaces/user-manual.interfaces';
import { USER_MANUALS } from '../user-manuals.data';

type ManualCard = UserManual & { url: string; updatedLabel: string };

@Component({
    selector: 'app-manual-list',
    standalone: true,
    imports: [],
    templateUrl: './manual-list.component.html'
})
export class ManualListComponent {
    private currentOrganization = inject(LoginService).currentOrganization;

    // Guides of feature-flagged modules only show when the module is on, same rule as the side menu
    manuals = computed<ManualCard[]>(() => {
        const features = this.currentOrganization()?.settings?.features ?? {};
        return USER_MANUALS
            .filter(manual => !manual.feature || features[manual.feature] === true)
            .map(manual => ({
                ...manual,
                url: `/manuales/${manual.file}?v=${manual.updated}`,
                updatedLabel: toDayMonthYear(manual.updated)
            }));
    });
}

// 'YYYY-MM-DD' -> 'DD/MM/YYYY' as plain text: through Date, a bare ISO date is UTC midnight
// and would show the day before in Mexico. The app has no 'es' locale for DatePipe either.
function toDayMonthYear(isoDate: string): string {
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
}
