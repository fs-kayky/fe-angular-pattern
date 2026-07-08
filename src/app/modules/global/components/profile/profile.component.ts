import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { Popover } from 'primeng/popover';
import { UsersService } from '../../services/users/users.service';
import { ISigninData } from '../../interfaces/ISignin';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-profile',
    imports: [AvatarModule, AvatarGroupModule, CommonModule, Popover, ButtonModule],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
    usersService = inject(UsersService);
    router = inject(Router);

    userData!: ISigninData | null;

    ngOnInit() {
        this.usersService.user$.subscribe((data) => {
            this.userData = data;
        });
    }

    handleLogOut() {
        this.usersService.logout()
    }

    navigateToRoute(route: string) {
        this.router.navigate([`${route}`])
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
