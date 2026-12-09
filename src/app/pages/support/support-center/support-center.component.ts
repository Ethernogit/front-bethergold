import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TicketListComponent } from '../tickets/ticket-list/ticket-list.component';
import { RoadmapViewComponent } from '../roadmap/roadmap-view/roadmap-view.component';
import { ManualListComponent } from '../manuals/manual-list/manual-list.component';
import { SupportInboxComponent } from '../inbox/support-inbox.component';
import { SupportService } from '../../../services/support.service';

type HelpTab = 'manuals' | 'tickets' | 'roadmap' | 'inbox';

// ?tab= in the link, so a tab can be shared (e.g. /help-center?tab=manuales)
const TAB_BY_PARAM: Record<string, HelpTab> = { manuales: 'manuals', reportes: 'tickets', funciones: 'roadmap', soporte: 'inbox' };

@Component({
    selector: 'app-support-center',
    standalone: true,
    imports: [CommonModule, TicketListComponent, RoadmapViewComponent, ManualListComponent, SupportInboxComponent],
    templateUrl: './support-center.component.html',
    styles: []
})
export class SupportCenterComponent implements OnInit {
    private supportService = inject(SupportService);

    activeTab = signal<HelpTab>(TAB_BY_PARAM[inject(ActivatedRoute).snapshot.queryParamMap.get('tab') ?? ''] ?? 'manuals');
    // Only platform admins (PLATFORM_ADMIN_EMAILS in the back) see the support inbox tab
    isPlatformAdmin = signal(false);

    ngOnInit() {
        this.supportService.getPlatformAccess().subscribe({
            next: (res) => this.setPlatformAccess(res.data?.isPlatformAdmin === true),
            error: () => this.setPlatformAccess(false)
        });
    }

    setActiveTab(tab: HelpTab) {
        this.activeTab.set(tab);
    }

    private setPlatformAccess(isAdmin: boolean) {
        this.isPlatformAdmin.set(isAdmin);
        // A ?tab=soporte link opened by someone else falls back to the first tab
        if (!isAdmin && this.activeTab() === 'inbox') this.activeTab.set('manuals');
    }

    // Same tab colors as Cotizaciones (quote-detail)
    tabClass(tab: HelpTab): string {
        return this.activeTab() === tab
            ? 'bg-[#FBF0C9] text-[#9A6F0A] dark:bg-[#4A474D] dark:text-[#E8C97A]'
            : 'text-[#6B6560] dark:text-gray-400 hover:text-[#191817] dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5';
    }
}
