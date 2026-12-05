import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { MeetingService } from '../../services/meeting';
import { Project } from '../../services/project';
import { User } from '../../services/user'; 
import { Topbar } from '../topbar/topbar';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    Sidebar, Topbar
  ],
  selector: 'app-new-meeting',
  styleUrl: './new-meeting.css',
  templateUrl: './new-meeting.html'
})
export class NewMeeting implements OnInit {

  meeting = {
    title: '',
    project_id: null as number | null,
    meeting_type: '',
    meeting_date: '',
    meeting_time: '',
    duration: '30 minutes',
    meeting_link: '',
    participant_ids: [] as number[],
    agenda: '',
    ai_enabled: true
  };

  projects: any[] = [];
  users: any[] = [];
  selectedUserId: number | null = null;
  loading = false;

  constructor(
    private meetingService: MeetingService,
    private projectService: Project,
    private userService: User,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.loadUsers();
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects || [];
      },
      error: (error) => {
        console.error('Unable to load projects:', error);
      }
    });
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users || [];
      },
      error: (error) => {
        console.error('Unable to load users:', error);
      }
    });
  }

  addParticipant(): void {
    if (!this.selectedUserId) {
      return;
    }
    if (!this.meeting.participant_ids.includes(this.selectedUserId)) {
      this.meeting.participant_ids.push(this.selectedUserId);
    }
    this.selectedUserId = null;
  }

  removeParticipant(userId: number): void {
    this.meeting.participant_ids = this.meeting.participant_ids.filter(id => id !== userId);
  }

  getParticipant(userId: number): any {
    return this.users.find(
      user => Number(user.id) === Number(userId)
    );
  }

  createMeeting(): void {
    if (
      !this.meeting.title ||
      !this.meeting.project_id ||
      !this.meeting.meeting_type ||
      !this.meeting.meeting_date ||
      !this.meeting.meeting_time
    ) {
      alert('Please fill all required fields.');
      return;
    }
    this.loading = true;
    this.meetingService.createMeeting(
      this.meeting
    ).subscribe({
      next: () => {
        this.loading = false;
        alert('Meeting created successfully.');
        this.router.navigate([
          '/meetings'
        ]);
      },
      error: (error) => {
        this.loading = false;
        console.error('Meeting creation failed:',error);
        alert(error?.error?.detail || 'Unable to create meeting.');
      }
    });
  }

  cancel(): void {
    this.router.navigate([
      '/meetings'
    ]);
  }
}