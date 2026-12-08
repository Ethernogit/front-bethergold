import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TicketListComponent } from '../tickets/ticket-list/ticket-list.component';
import { RoadmapViewComponent } from '../roadmap/roadmap-view/roadmap-view.component';
import { ManualListComponent } from '../manuals/manual-list/manual-list.component';

type HelpTab = 'manuals' | 'tickets' | 'roadmap';

// ?tab= in the link, so a tab can be shared (e.g. /help-center?tab=manuales)
const TAB_BY_PARAM: Record<string, HelpTab> = { manuales: 'manuals', reportes: 'tickets', funciones: 'roadmap' };

@Component({
    selector: 'app-support-center',
    standalone: true,
    imports: [CommonModule, TicketListComponent, RoadmapViewComponent, ManualListComponent],
    templateUrl: './support-center.component.html',
    styles: []
})
export class SupportCenterComponent {
    activeTab: HelpTab = TAB_BY_PARAM[inject(ActivatedRoute).snapshot.queryParamMap.get('tab') ?? ''] ?? 'manuals';

    setActiveTab(tab: HelpTab) {
        this.activeTab = tab;
    }

    // Same tab colors as Cotizaciones (quote-detail)
    tabClass(tab: HelpTab): string {
        return this.activeTab === tab
            ? 'bg-[#FBF0C9] text-[#9A6F0A] dark:bg-[#4A474D] dark:text-[#E8C97A]'
            : 'text-[#6B6560] dark:text-gray-400 hover:text-[#191817] dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5';
    }
}
