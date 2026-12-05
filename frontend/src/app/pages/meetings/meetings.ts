import {
  ChangeDetectorRef,
  Component, OnDestroy,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { MeetingService } from '../../services/meeting';
import { Topbar } from '../topbar/topbar';

@Component({
  imports: [
    CommonModule,
    Sidebar,
    RouterLink, Topbar
  ],
  selector: 'app-meetings',
  styleUrl: './meetings.css',
  templateUrl: './meetings.html'
})
export class Meetings implements OnInit, OnDestroy {

  meetings: any[] = [];

  showAllMeetings = false;

  loading = false;

  selectedMeeting: any = null;
  private statusInterval: any;

  constructor(
    private meetingService: MeetingService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadMeetings();
    this.statusInterval = setInterval(() => {
      this.loadMeetings();
    }, 30000);
  }
  ngOnDestroy(): void {
    if (this.statusInterval) {
      clearInterval(this.statusInterval);
    }
  }

  loadMeetings(): void {
    this.loading = true;
    const request = this.showAllMeetings
      ? this.meetingService.getMeetings()
      : this.meetingService.getLatestMeetings();
    request.subscribe({
      next: (meetings) => {
        this.meetings = meetings || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Unable to load meetings:',
          error
        );
        this.meetings = [];
        this.loading = false;
      }
    });
  }

  viewAllMeetings(): void {
    this.showAllMeetings = true;
    this.loadMeetings();
  }

  showLatestMeetings(): void {
    this.showAllMeetings = false;
    this.loadMeetings();
  }

  openMeeting(meeting: any): void {
    this.selectedMeeting = meeting;
    if (meeting.meeting_link) {
      window.open(
        meeting.meeting_link,
        '_blank'
      );
    }
  }

  joinMeeting(meeting: any): void {
    if (!meeting.meeting_link) {
      alert('No meeting link is available.');
      return;
    }
    window.open(
      meeting.meeting_link,
      '_blank'
    );
  }

  createMeeting(): void {
    // Navigation is handled by routerLink.
  }

  deleteMeeting(meeting: any): void {
    if (
      meeting.status === 'In Progress' ||
      meeting.status === 'Completed'
    ) {
      return;
    }
    const confirmed = confirm(
      `Are you sure you want to delete "${meeting.title}"?`
    );
    if (!confirmed) {
      return;
    }
    this.meetingService.deleteMeeting(meeting.id).subscribe({
      next: () => {
        alert('Meeting deleted successfully.');
        this.loadMeetings();
      },
      error: (error) => {
        console.error(
          'Unable to delete meeting:',
          error
        );

        alert(
          error?.error?.detail ||
          'Unable to delete meeting.'
        );
      }
    });
  }

  summaryLoading = false;
  summaryMeeting: any = null;
  transcript = '';

  generateSummary(meeting: any): void {
    this.summaryMeeting = meeting;
    this.transcript = meeting.transcript || '';
    if (!this.transcript.trim()) {
      this.transcript = prompt(
        'Paste the meeting transcript here:'
      ) || '';
    }
    if (!this.transcript.trim()) {
      alert('Please provide the meeting transcript first.');
      return;
    }
    this.summaryLoading = true;
    this.meetingService
      .summarizeMeeting(meeting.id, this.transcript)
      .subscribe({
        next: (response) => {
          this.summaryLoading = false;
          meeting.summary = response.summary;
          meeting.decisions = response.decisions;
          meeting.action_items = response.action_items;
          alert('AI summary generated successfully.');
        },
        error: (error) => {
          this.summaryLoading = false;
          console.error(
            'AI summary generation failed:',
            error
          );
          alert(
            error?.error?.detail ||
            'Unable to generate AI summary.'
          );
        }
      });
  }
}