import { Component, inject, OnInit } from '@angular/core';
import { ProfileComponent } from "../profile/profile.component";
import { GridMenuComponent } from "../grid-menu/grid-menu.component";
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings-header',
  imports: [ProfileComponent, GridMenuComponent, CommonModule],
  templateUrl: './settings-header.component.html',
  styleUrl: './settings-header.component.scss'
})
export class SettingsHeaderComponent {

  private router = inject(Router)

  goBackHome() {

    this.router.navigate(['home'])

  }

}
