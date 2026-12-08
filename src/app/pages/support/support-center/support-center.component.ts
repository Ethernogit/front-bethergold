import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TicketListComponent } from '../tickets/ticket-list/ticket-list.component';
import { RoadmapViewComponent } from '../roadmap/roadmap-view/roadmap-view.component';
import { ManualListComponent } from '../manuals/manual-list/manual-list.component';

type HelpTab = 'manuals' | 'tickets' | 'roadmap';

// ?tab= in the link, so a tab can be shared (e.g. /help-center?tab=manuales)
const TAB_BY_PARAM: Record<string, HelpTab> = { manuales: 'manuals', reportes: 'tickets', funciones: 'roadmap' };

@Component({
    selector: 'app-support-center',
    standalone: true,
    imports: [CommonModule, RouterModule, TicketListComponent, RoadmapViewComponent, ManualListComponent],
    templateUrl: './support-center.component.html',
    styles: []
})
export class SupportCenterComponent {
    activeTab: HelpTab = TAB_BY_PARAM[inject(ActivatedRoute).snapshot.queryParamMap.get('tab') ?? ''] ?? 'manuals';

    setActiveTab(tab: HelpTab) {
        this.activeTab = tab;
    }
}
