import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { NotificationsService } from '../../services/notifications/notifications.service';

import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-notification-dialog',
  standalone: true,
  imports: [DialogModule, ButtonModule, CommonModule, TabsModule],
  templateUrl: './notification-dialog.component.html',
  styleUrl: './notification-dialog.component.scss'
})
export class NotificationDialogComponent implements OnInit {
  notificationsService = inject(NotificationsService);

  visible!: boolean;
  notifications: any[] = [];
  projectId: number = 1; // ID 1 refere-se ao Master

  ngOnInit() {
    this.notificationsService.visibleInformation.subscribe(data => {
      this.visible = data;
      if (this.visible) {
        this.loadNotifications();
      }
    });
  }

  async loadNotifications() {
    this.notifications = await this.notificationsService.getNotifications(this.projectId) || [];
  }

  get unreadNotifications() {
    return this.notifications.filter(n => !n.seen).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  get allNotifications() {
    return [...this.notifications].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async markAsSeen(notification: any) {
    if (!notification.seen) {
      const success = await this.notificationsService.markAsSeen(notification.id, this.projectId);
      if (success) {
        notification.seen = true;
        this.notificationsService.refreshUnseenCount(this.projectId);
      }
    }
  }

  toggleVisibility() {
    this.notificationsService.toggleVisibility();
  }

  customClose() {
    this.notificationsService.customClose();
  }
  // Fim da Caixa do Dialogo
}
