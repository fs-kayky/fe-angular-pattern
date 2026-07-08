import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Popover } from 'primeng/popover';
import { LoadingComponent } from "../loading/loading.component";
import { take } from 'rxjs';
import { ProjectsService } from '../../services/projects/projects.service';
import { IProjectData } from '../../interfaces/IProject';

@Component({
  selector: 'app-grid-menu',
  imports: [Popover, CommonModule, LoadingComponent],
  templateUrl: './grid-menu.component.html',
  styleUrl: './grid-menu.component.scss'
})
export class GridMenuComponent implements OnInit {
  cardsService = inject(ProjectsService);

  availabeCards!: IProjectData[] | null;
  isLoading: boolean = true;

  ngOnInit() {
    this.cardsService.availabeCards$
      .pipe(take(1))
      .subscribe(async (cards) => {
        if (!cards) {
          await this.cardsService.getAllAvailabeProjects();
        }
      });

    this.cardsService.availabeCards$
      .subscribe(cards => {
        this.availabeCards = cards ?? [];
        this.isLoading = false;
      });
  }

  redirect(link: string) {
    window.open(link, "_blank");
  }
}
