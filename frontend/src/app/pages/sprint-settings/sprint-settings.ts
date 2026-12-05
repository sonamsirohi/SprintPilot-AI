import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';

@Component({
  imports: [Sidebar],
  selector: 'app-sprint-settings',
  styleUrl: './sprint-settings.css',
  templateUrl: './sprint-settings.html',
})
export class SprintSettings {
  constructor(private router: Router) {}

  saveSettings() {
    console.log('Sprint settings saved');

    this.router.navigate(['/sprint-planning']);
  }

  cancel() {
    this.router.navigate(['/sprint-planning']);
  }
}
