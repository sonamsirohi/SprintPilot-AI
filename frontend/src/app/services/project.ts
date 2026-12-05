import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class Project {

  private apiUrl = 'http://127.0.0.1:8000/api/projects';
  private aiApiUrl = 'http://127.0.0.1:8000/api/ai';

  constructor(
    private http: HttpClient
  ) {}

  createProject(projectData: any) {
    return this.http.post(
      `${this.apiUrl}/`,
      projectData
    );
  }

  getProjects() {
    return this.http.get<any[]>(
      `${this.apiUrl}/`
    );
  }

  generateProjectPlan(projectId: number) {
    return this.http.post<any>(
      `${this.aiApiUrl}/project-plan`,
      {
        project_id: projectId
      }
    );
  }

  createProjectPlan(projectId: number, plan: any) {
  return this.http.post<any>(
    `${this.aiApiUrl}/project-plan/create`,
    {
      project_id: projectId,
      plan: plan
    }
  );
}
}