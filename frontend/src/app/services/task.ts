import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class Task {

  private apiUrl = 'http://127.0.0.1:8000/api/tasks';

  constructor(
    private http: HttpClient
  ) {}

  createTask(taskData: any) {
    return this.http.post(`${this.apiUrl}/`, taskData);
  }

  getTasks() {
    return this.http.get<any[]>(`${this.apiUrl}/`);
  }

  getTask(taskId: number) {
    return this.http.get<any>(`${this.apiUrl}/${taskId}`);
  }

  getProjectTasks(projectId: number) {
    return this.http.get<any[]>(
      `${this.apiUrl}/project/${projectId}`
    );
  }
}