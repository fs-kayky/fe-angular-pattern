import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToolbarModule } from 'primeng/toolbar';
import { SplitButtonModule } from 'primeng/splitbutton';
import { MenuItem } from 'primeng/api';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { BadgeModule } from 'primeng/badge';
import { ISigninData } from '../../interfaces/ISignin';
import { UsersService } from '../../services/users/users.service';
import { CommonModule } from '@angular/common';
import { NotificationsService } from '../../services/notifications/notifications.service';
import { Router } from '@angular/router';
import { GridMenuComponent } from "../grid-menu/grid-menu.component";
import { ProfileComponent } from "../profile/profile.component";

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [ToolbarModule, ButtonModule, SplitButtonModule, InputTextModule, SidebarComponent, AvatarModule, AvatarGroupModule, BadgeModule, CommonModule, GridMenuComponent, ProfileComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  usersService = inject(UsersService);
  router = inject(Router);
  notificationsService = inject(NotificationsService);

  items: MenuItem[] | undefined;
  userData!: ISigninData | null;
  unseenCount: number = 0;

  ngOnInit() {
    this.items = [
      {
        label: 'Update',
        icon: 'pi pi-refresh'
      },
      {
        label: 'Delete',
        icon: 'pi pi-times'
      }
    ];

    this.usersService.user$.subscribe((data) => {
      this.userData = data;
      if (data) {
        // Inicializa a contagem ao logar
        this.notificationsService.refreshUnseenCount(1);
      }
    });

    this.notificationsService.unseenCountInformation.subscribe(count => {
      this.unseenCount = count;
    });
  }

  openNotification() {
    this.notificationsService.toggleVisibility();
  }

  get primaryRole(): string | null {
    return this.userData?.user?.projects?.[0]?.role ?? null;
  }
}
