import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { DrawerModule, Drawer } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { AvatarModule } from 'primeng/avatar';
import { StyleClassModule } from 'primeng/styleclass';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UsersService } from '../../services/users/users.service';
import { ButtonThemeComponent } from '../button-theme/button-theme.component';
import { SidebarService } from '../../services/sidebar/sidebar.service';
import { ISidebar } from '../../interfaces/IRoutes';
import { ISigninData } from '../../interfaces/ISignin';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [DrawerModule, ButtonModule, RippleModule, AvatarModule, StyleClassModule, CommonModule, ButtonThemeComponent],
    templateUrl: './sidebar.component.html',
    styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
    private usersService = inject(UsersService);
    private sidebarService = inject(SidebarService);
    private router = inject(Router);

    userData!: ISigninData | null;
    userImageLink!: string;
    fullName!: string;
    sidebarVisible: boolean = false;
    availableRoutes!: ISidebar[];

    @ViewChild('sidebarRef') sidebarRef!: Drawer;

    async ngOnInit() {
        this.usersService.user$.subscribe((data) => {
            this.userData = data;

            if (this.userData) {
                this.fullName = `${this.userData.user.firstName} ${this.userData.user.lastName}`;
                this.userImageLink = `https://ui-avatars.com/api/?name=${this.userData.user.firstName[0]}+${this.userData.user.lastName[0]}&background=0E574E&color=FFF&size=128&bold=true`;
            }
        });

        this.sidebarService.sidebar$.subscribe(async sidebar => {
            if (!sidebar) {
                await this.sidebarService.getMasterSidebarObject();
            } else {
                this.availableRoutes = sidebar;
            }
        });
    };

    closeCallback(e: any): void {
        this.sidebarRef.close(e);
    }

    customClose() {
        this.sidebarVisible = false;
    }

    logOut() {
        this.usersService.logout();
    }

    navigateTo(route: string) {
        this.sidebarVisible = false;

        if (route.startsWith("https")) {
            const url = new URL(route);

            window.location.assign(url.toString());
        } else {
            this.router.navigate([route]);
        }
    }

    navigateToWithQuery(route: string, target: string) {
        this.sidebarVisible = false;

        if (route.startsWith("https")) {
            const url = new URL(route);
            if (target) url.searchParams.set('target', target);

            window.location.assign(url.toString());
        } else {
            this.router.navigate([route], { queryParams: { target } });
        }
    }

    navigateToMasterSettings() {
        if (window.location.href.startsWith('https://master.bagaggio.com.br')) {
            this.router.navigate(['/settings']);
        } else {
            window.location.assign("https://master.bagaggio.com.br/settings");
        }
    }

    get avatarUrl() {
        if (this.userData?.user.avatarUrl) {
            return this.userData?.user.avatarUrl
        }
        return `https://ui-avatars.com/api/?name=${this.userData?.user?.firstName}+${this.userData?.user?.lastName}&background=0E574E&color=FFF&size=128&bold=true`
    }
}
