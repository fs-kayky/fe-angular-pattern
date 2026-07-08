import { inject, Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { BehaviorSubject } from 'rxjs';
import { UsersService } from '../users/users.service';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';

@Injectable({
    providedIn: 'root'
})
export class NotificationsService {
    private cookieService = inject(CookieService);
    private http = inject(HttpClient);
    private messageService = inject(MessageService);
    private userService = inject(UsersService)

    usersService = inject(UsersService);

    private visible = new BehaviorSubject<boolean>(false);
    visibleInformation = this.visible.asObservable();

    private unseenCount = new BehaviorSubject<number>(0);
    unseenCountInformation = this.unseenCount.asObservable();

    private url: string = 'https://logistic-gateway.bagaggio.com.br/api/v1/notifications'


    constructor() {
        // A notificação aparece apenas se o usuário estiver logado.

        // COMENTADO ENQUANTO A NOTIFICAÇÃO NÃO PRECISA APARECER.
        // this.usersService.userInformations.subscribe((data) => {
        //   if(data){
        //     if(!this.cookieService.get('notification')){
        //       this.visible.next(true);
        //       this.cookieService.set('notification', `${JSON.stringify({viewed: false})}`, 1);
        //     } else{
        //       if(!JSON.parse(this.cookieService.get('notification')).viewed){
        //         this.visible.next(false);
        //       this.cookieService.set('notification', `${JSON.stringify({viewed: true})}`, 1);
        //       }
        //     }
        //   }
        //   return null
        // })
    }

    async createNotification(newNotificationDTO: any) {

        console.log(newNotificationDTO)


        return new Promise<boolean>((resolve, _) => {
            this.http.post<any>(`${this.url}/notifications`, newNotificationDTO, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: (data) => {
                    console.log(data)
                    this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: "Notificação criada com sucesso." })
                    resolve(true)
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro ao criar notificação.', detail: "Ocorreu um erro ao tentar criar a notificação." })
                    resolve(false);
                }
            })
        })

    }

    updateNotification(notificationId: string, payload: { title?: string, body?: string }) {
        return new Promise<boolean>((resolve, _) => {
            this.http.patch<any>(`${this.url}/notifications/${notificationId}`, payload, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: () => {
                    this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: "Notificação editada com sucesso." });
                    resolve(true);
                },
                error: () => {
                    this.messageService.add({ severity: 'error', summary: 'Erro', detail: "Não foi possível editar a notificação." });
                    resolve(false);
                }
            });
        });
    }

    cancelNotification(notificationId: string) {
        return new Promise<boolean>((resolve, _) => {
            this.http.delete<any>(`${this.url}/notifications/${notificationId}`, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: () => {
                    this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: "Notificação cancelada com sucesso." });
                    resolve(true);
                },
                error: () => {
                    this.messageService.add({ severity: 'error', summary: 'Erro', detail: "Não foi possível cancelar a notificação." });
                    resolve(false);
                }
            });
        });
    }

    getNotifications(projectId: number) {
        return new Promise<any[]>((resolve, _) => {
            this.http.get<any>(`${this.url}/notifications?projectId=${projectId}`, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: (res) => {
                    const data = res.data || [];
                    this.updateUnseenCountFromList(data);
                    resolve(data);
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro', detail: "Não foi possível buscar as notificações." })
                    resolve([]);
                }
            })
        })
    }

    private updateUnseenCountFromList(notifications: any[]) {
        const count = notifications.filter(n => !n.seen).length;
        this.unseenCount.next(count);
    }

    async refreshUnseenCount(projectId: number) {
        await this.getNotifications(projectId);
    }

    getProjectHistory(projectId: number) {
        return new Promise<any[]>((resolve, _) => {
            this.http.get<any>(`${this.url}/notifications/project/${projectId}`, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: (res) => {
                    resolve(res.data || []);
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro', detail: "Não foi possível buscar o histórico de notificações." })
                    resolve([]);
                }
            })
        })
    }

    markAsSeen(notificationId: string, projectId: number) {
        return new Promise<boolean>((resolve, _) => {
            this.http.post<any>(`${this.url}/notifications/${notificationId}/seen`, { projectId }, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: (data) => {
                    resolve(true)
                },
                error: (error: any) => {
                    resolve(false);
                }
            })
        })
    }

    toggleVisibility() {
        if (this.visible.value == true) {
            this.visible.next(false);

            // Guardando um valor nos Cookies por um período de 7 dias.
            this.cookieService.set('notification', `${JSON.stringify({ viewed: true })}`, 1);
        } else {
            this.visible.next(true);

            // Guardando um valor nos Cookies por um período de 7 dias.
            this.cookieService.set('notification', `${JSON.stringify({ viewed: false })}`, 1);
        }
    }

    customClose() {
        this.visible.next(false);

        // Guardando um valor nos Cookies por um período de 7 dias.
        this.cookieService.set('notification', `${JSON.stringify({ viewed: true })}`, 1);
    }

    // getCookieInformation(){
    //   try{
    //     const notificationData = JSON.parse(this.cookieService.get('notification'));

    //     if(!notificationData){
    //       this.visible.next(true);
    //       this.cookieService.set('notification', `${JSON.stringify({viewed: true})}`, 1);
    //       return null
    //     }

    //     if (notificationData && !notificationData.viewed){
    //       this.visible.next(true);
    //       this.cookieService.set('notification', `${JSON.stringify({viewed: true})}`, 1);
    //       return null
    //     }

    //     this.visible.next(false);
    //     this.cookieService.set('notification', `${JSON.stringify({viewed: false})}`, 1);
    //     return null
    //   } catch{
    //     this.visible.next(true);
    //     this.cookieService.set('notification', `${JSON.stringify({viewed: true})}`, 1);
    //     return null
    //   }
    // }
}
