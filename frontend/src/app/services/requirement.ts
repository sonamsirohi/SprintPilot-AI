import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RequirementService {

  private apiUrl =
    'http://127.0.0.1:8000/api';

  constructor(
    private http: HttpClient
  ) {}


  getProjects(): Observable<any[]> {

    return this.http.get<any[]>(
      `${this.apiUrl}/projects/`
    );
  }

  getRequirements(
    projectId: number
  ): Observable<any[]> {

    return this.http.get<any[]>(
      `${this.apiUrl}/requirements/?project_id=${projectId}`
    );
  }

  createRequirement(
    requirement: any
  ): Observable<any> {

    return this.http.post<any>(
      `${this.apiUrl}/requirements/`,
      requirement
    );
  }

  generateTasks(
    requirementId: number
  ): Observable<any> {

    return this.http.post<any>(
      `${this.apiUrl}/requirements/${requirementId}/generate-tasks`,
      {}
    );
  }

  getTasksByRequirement(
    requirementId: number
  ): Observable<any[]> {

    return this.http.get<any[]>(
      `${this.apiUrl}/tasks/requirement/${requirementId}`
    );
  }
}