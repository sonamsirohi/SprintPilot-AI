import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MeetingService {

  private apiUrl = 'http://127.0.0.1:8000/api/meetings';

  constructor(private http: HttpClient) {}

  createMeeting(data: any) {
    return this.http.post<any>(
      `${this.apiUrl}/`,
      data
    );
  }

  getLatestMeetings(projectId?: number) {
    let url = `${this.apiUrl}/latest`;

    if (projectId) {
      url += `?project_id=${projectId}`;
    }

    return this.http.get<any[]>(url);
  }

  getMeetings(projectId?: number) {
    let url = `${this.apiUrl}/?limit=10`;

    if (projectId) {
      url += `&project_id=${projectId}`;
    }

    return this.http.get<any[]>(url);
  }

  getMeeting(meetingId: number) {
    return this.http.get<any>(
      `${this.apiUrl}/${meetingId}`
    );
  }

  joinMeeting(
    meetingId: number,
    userId: number
  ) {
    return this.http.post<any>(
      `${this.apiUrl}/${meetingId}/join?user_id=${userId}`,
      {}
    );
  }

  completeMeeting(meetingId: number) {
    return this.http.post<any>(
      `${this.apiUrl}/${meetingId}/complete`,
      {}
    );
  }

  summarizeMeeting(
    meetingId: number,
    transcript: string
  ) {
    return this.http.post<any>(
      `${this.apiUrl}/${meetingId}/summarize`,
      {
        transcript
      }
    );
  }

  deleteMeeting(meetingId: number) {
  return this.http.delete<any>(
    `${this.apiUrl}/${meetingId}`
  );
}
}