import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { UpdateAvatarResponse, UpdatePassword, UpdateUser } from '../../interfaces/IUpdateUser';
import { MessageService } from 'primeng/api';
import { UsersService } from '../users/users.service';

@Injectable({
    providedIn: 'root'
})
export class ProfileService {

    constructor() { }

    private http = inject(HttpClient)
    private messageService = inject(MessageService);
    private userService = inject(UsersService);

    private url: string = "https://logistic-gateway.bagaggio.com.br/api/v1/master";


    async updateUser(updateInfoDTO: Partial<UpdateUser>) {
        return new Promise<boolean>((resolve, _) => {
            this.http.patch<any>(`${this.url}/users/me`, updateInfoDTO, { withCredentials: true }).subscribe({
                next: (data) => {
                    resolve(true);
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar perfil.', detail: "Ocorreu um erro na Atualização das suas informações" })
                    resolve(false);
                }
            })
        });
    }

    async updatePassword(updatePasswordDTO: UpdatePassword) {
        return new Promise<boolean>((resolve, _) => {
            this.http.patch<any>(`${this.url}/auth/me/password`, updatePasswordDTO, { withCredentials: true }).subscribe({
                next: (data) => {
                    resolve(true);
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar perfil.', detail: "Ocorreu um erro na Atualização das suas informações" })
                    resolve(false);
                }
            })
        });
    }

    async updateAvatar(avatar: File) {

        const formData = new FormData();
        formData.append('file', avatar);

        return new Promise<string | false>((resolve, _) => {
            this.http.patch<UpdateAvatarResponse>(`${this.url}/users/images`, formData, { withCredentials: true, headers: this.userService.temporaryToken() }).subscribe({
                next: (data) => {
                    resolve(data.data.avatarUrl);
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar avatar.', detail: error.error.detail })
                    resolve(false);
                }
            })
        });
    }

}
