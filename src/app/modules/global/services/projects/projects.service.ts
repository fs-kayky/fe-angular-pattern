import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';
import { IProjectData, IProjectsResponse } from '../../interfaces/IProject';

@Injectable({
  providedIn: 'root'
})
export class ProjectsService {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);

  private availabeCardsSubject = new BehaviorSubject<IProjectData[] | null>(null);
  availabeCards$ = this.availabeCardsSubject.asObservable();

  url: string = "https://logistic-gateway.bagaggio.com.br";
  // url: string = "http://localhost:5685";

  getAllAvailabeProjects() {

    return new Promise<boolean>((resolve, _) => {
      this.http.get<IProjectsResponse>(`${this.url}/api/v1/master/users/projects/available`, { withCredentials: true }).subscribe({
        next: (data) => {
          this.availabeCardsSubject.next(data.data);
          resolve(true);
        },
        error: (error: any) => {
          this.messageService.add({ severity: 'error', summary: 'Não foi possível encontras os cards.', detail: error.error.detail })
          resolve(false);
        }
      })
    });
  }
}
