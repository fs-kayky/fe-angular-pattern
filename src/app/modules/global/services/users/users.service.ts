import { inject, Injectable } from '@angular/core';
import { ISigninData, ISigninRequest, ISigninResponse } from '../../interfaces/ISignin';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class UsersService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private messageService = inject(MessageService);

    private userSubject = new BehaviorSubject<ISigninData | null>(null);
    user$ = this.userSubject.asObservable();

    url: string = "https://logistic-gateway.bagaggio.com.br/api/v1/master";
    // private token: string = '';

    private token: string = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3NJZCI6MiwiYWN0aXZlIjp0cnVlLCJlbWFpbCI6ImtheWt5LnJvZHJpZ3Vlc0BiYWdhZ2dpby5jb20uYnIiLCJzdWIiOiJrYXlreS5yb2RyaWd1ZXMiLCJmaXJzdE5hbWUiOiJLYXlreSIsImxhc3ROYW1lIjoiUm9kcmlndWVzIiwiY3BmIjoiMTk3NjA3NDc3MDciLCJtYXRyaWN1bGEiOm51bGwsImZpbGlhbCI6IjAxMDEwMCIsImpvYlRpdGxlIjoiRVNUQUdJQVJJTyIsImpvYlR5cGUiOiJDTFQiLCJtaWNyb0FyZWEiOiJERVNFTlZPTFZJTUVOVE8iLCJtYWNyb0FyZWEiOiJURUNIIiwibGVhZGVyIjpmYWxzZSwiYWRtaXNzaW9uRGF0ZSI6IjIwMjQtMDctMTUiLCJhdmF0YXJVcmwiOiJodHRwczovL21hc3Rlci1pbWFnZXMuYmFnYWdnaW8uY29tLmJyLzhjM2VmZTEyLTA1NGUtNGM5Ni04NzQ4LTA1ZjdkYmFkNWRmZi53ZWJwIiwibGVhZGVySWQiOjYsInByb2plY3RzIjpbeyJuYW1lIjoiTWFzdGVyIiwicm9sZSI6IkRFVkVMT1BFUiJ9LHsibmFtZSI6IldvcmtmbG93Iiwicm9sZSI6Ik9XTkVSIn0seyJuYW1lIjoiU0FDIElBIiwicm9sZSI6Ik9XTkVSIn1dLCJleHAiOjE3ODM2MDYyMTV9.KDFOC8jqtJqlCMAWadHppMx8yLggA_JvrppEEyInFj4';

    constructor() { }

    async rehydrateSession() {
        const response = await this.getUserData();
        return response;
    }

    get currentUser(): ISigninData | null {
        return this.userSubject.value;
    }

    updateLocalUser(data: Partial<ISigninData['user']>) {
        const current = this.userSubject.value;

        if (!current) return;

        this.userSubject.next({
            ...current,
            user: {
                ...current.user,
                ...data
            }
        });
    }

    signin(data: ISigninRequest) {
        return new Promise<boolean>((resolve, _) => {
            this.http.post<ISigninResponse>(`${this.url}/auth/login`, data, { withCredentials: true, headers: this.temporaryToken() }).subscribe({
                next: (data) => {
                    this.userSubject.next(data.data);
                    resolve(true);
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Login Inválido', detail: error.error.detail })
                    resolve(false);
                }
            })
        });
    }

    async logout() {
        return new Promise<boolean>((resolve, _) => {
            this.http.post(`${this.url}/auth/logout`, {}, { withCredentials: true }).subscribe({
                next: (_) => {
                    this.userSubject.next(null)
                    this.router.navigate(["/signin"])
                    resolve(true);
                }, error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Login Inválido', detail: error.error.detail })
                    resolve(false);
                }
            })
        });
    }

    getUserData() {
        return new Promise<boolean>((resolve, _) => {
            this.http.get<ISigninResponse>(`${this.url}/auth/me`, { withCredentials: true, headers: this.temporaryToken() }).subscribe({
                next: (data) => {
                    this.userSubject.next(data.data);
                    resolve(true);
                }, error: (error: any) => {
                    resolve(false);
                }
            })
        })
    }

    // METODOS FORGET - PASSWORD
    sendEmailForgetPassword(email: string) {
        return new Promise<any | boolean>((resolve, _) => {
            this.http.post<any>(`${this.url}/auth/password`, { email }, { withCredentials: true }).subscribe({
                next: (data) => {
                    if (data && data?.message) {
                        this.messageService.add({ severity: 'success', summary: 'E-mail Enviado!', detail: "O código de validação foi enviado para o e-mail informado." });
                        resolve(data);
                    } else {
                        this.messageService.add({ severity: 'error', summary: 'Erro ao Enviar o E-mail!', detail: 'Ocorreu um erro ao tentar enviar o E-mail de recuperação.' });
                        resolve(false);
                    }
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro ao Enviar o E-mail!', detail: error.error.detail });
                    resolve(false);
                }
            })
        })
    }

    validateHashCode(code: number) {
        return new Promise<any>((resolve, _) => {
            this.http.post<any>(`${this.url}/auth/code`, { code }, { withCredentials: true }).subscribe({
                next: (data) => {
                    if (data) {
                        this.messageService.add({ severity: 'success', summary: 'Código Validado!', detail: 'Código de confirmação validado.' });
                        resolve(data);
                    } else {
                        this.messageService.add({ severity: 'error', summary: 'Código Inválido!', detail: 'O código de confirmação informado é inválido ou esta expirado.' });
                        resolve(false);
                    }
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Código Inválido!', detail: error.error.detail });
                    resolve(false);
                }
            })
        })
    }

    editPasswordWithOutOldPassword(data: { newPassword: string, confirmNewPassword: string }) {
        return new Promise<boolean>((resolve, _) => {
            this.http.patch<any>(`${this.url}/auth/password`, data, { withCredentials: true }).subscribe({
                next: (data) => {
                    if (data && data?.message) {
                        this.messageService.add({ severity: 'success', summary: 'Senha Alterada!', detail: "A senha foi alterada com sucesso." });
                        resolve(true);
                    } else {
                        this.messageService.add({ severity: 'error', summary: 'Erro ao Alterar a Senha!', detail: 'Ocorreu um erro durante a alteração da senha.' });
                        resolve(false);
                    }
                },
                error: (error: any) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro ao Alterar a Senha!', detail: error.error.detail });
                    resolve(false);
                }
            })
        })
    }

    temporaryToken() {
        let headers = new HttpHeaders;
        headers = headers.set('Authorization', `Bearer ${this.token}`)

        return headers;
    }

}
