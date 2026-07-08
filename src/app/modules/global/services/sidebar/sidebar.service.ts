import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';
import { ISidebarResponse } from '../../interfaces/IRoutes';
import { UsersService } from '../users/users.service';

@Injectable({
    providedIn: 'root'
})
export class SidebarService {
    private http = inject(HttpClient);
    private messageService = inject(MessageService);

    private userService = inject(UsersService)
    private sidebarSubject = new BehaviorSubject<any | null>(null);
    sidebar$ = this.sidebarSubject.asObservable()

    private loaded = false;
    private url: string = 'https://logistic-gateway.bagaggio.com.br/api/v1/master'

    async ensureSidebar() {
        if (this.loaded) return;
        await this.getMasterSidebarObject();
    }

    async getMasterSidebarObject() {
        return new Promise<boolean>((resolve, _) => {
            this.http.get<ISidebarResponse>(`${this.url}/sidebars?project=master`, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: (data) => {
                    this.sidebarSubject.next(data.data);
                    resolve(true);
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Não foi possível encontrar a sidebar.', detail: error.error.detail });
                    resolve(false);
                }
            })
        });
    }
}
