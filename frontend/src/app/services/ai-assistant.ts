import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AiAssistantService {

  private apiUrl = 'http://127.0.0.1:8000/api/ai-assistant';

  constructor(private http: HttpClient) {}

  sendMessage(projectId: number, message: string) {
    return this.http.post<any>(
      `${this.apiUrl}/chat`,
      {
        project_id: projectId,
        message: message
      }
    );
  }

  uploadDocument(projectId: number, file: File) {
    const formData = new FormData();

    formData.append(
      'project_id',
      projectId.toString()
    );

    formData.append(
      'file',
      file
    );

    return this.http.post<any>(
      `${this.apiUrl}/upload`,
      formData
    );
  }

  getDocuments(projectId: number) {
    return this.http.get<any[]>(
      `${this.apiUrl}/documents`,
      {
        params: {
          project_id: projectId.toString()
        }
      }
    );
  }

  viewDocument(projectId: number, documentId: number) {
    return this.http.get(
      `${this.apiUrl}/documents/${documentId}/view`,
      {
        params: {
          project_id: projectId.toString()
        },
        responseType: 'text'
      }
    );
  }

  askDocument(
    projectId: number,
    documentId: number,
    message: string
  ) {
    return this.http.post<any>(
      `${this.apiUrl}/ask-document`,
      {
        project_id: projectId,
        document_id: documentId,
        message: message
      }
    );
  }

  summarizeMeeting(projectId: number, meetingNotes: string) {
    return this.http.post<any>(
      `${this.apiUrl}/summarize-meeting`,
      {
        project_id: projectId,
        meeting_notes: meetingNotes
      }
    );
  }

  convertRequirements(projectId: number, requirements: string) {
    return this.http.post<any>(
      `${this.apiUrl}/convert-requirements`,
      {
        project_id: projectId,
        requirements: requirements
      }
    );
  }

  generateSprintPlan(projectId: number) {
    return this.http.post<any>(
      `${this.apiUrl}/generate-sprint`,
      {
        project_id: projectId
      }
    );
  }
}