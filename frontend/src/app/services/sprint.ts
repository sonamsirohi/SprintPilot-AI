import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class Sprint {

  private apiUrl = 'http://127.0.0.1:8000/api/sprints';

  constructor(private http: HttpClient) {}

  getSprints() {
    return this.http.get<any[]>(
      `${this.apiUrl}/`
    );
  }

  getProjectSprints(projectId: number) {
    return this.http.get<any[]>(
      `${this.apiUrl}/project/${projectId}`
    );
  }

  getSprint(sprintId: number) {
    return this.http.get<any>(
      `${this.apiUrl}/${sprintId}`
    );
  }

  createSprint(sprintData: any) {
    return this.http.post(
      `${this.apiUrl}/`,
      sprintData
    );
  }
}