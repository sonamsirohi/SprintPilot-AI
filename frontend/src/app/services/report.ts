import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private apiUrl = 'http://127.0.0.1:8000/api/reports';
  private projectApiUrl = 'http://127.0.0.1:8000/api/projects';

  constructor(
    private http: HttpClient
  ) {}

  getProjects() {
    return this.http.get<any[]>(
      `${this.projectApiUrl}/`
    );
  }

  getReports(projectId?: number) {

    let params = new HttpParams();

    if (projectId) {
      params = params.set(
        'project_id',
        projectId.toString()
      );
    }

    return this.http.get<any[]>(
      `${this.apiUrl}/`,
      { params }
    );
  }

  generateReport(
    projectId: number,
    reportType: string,
    format: string
  ) {

    return this.http.post<any>(
      `${this.apiUrl}/generate`,
      {
        project_id: projectId,
        report_type: reportType,
        format: format
      }
    );
  }

  uploadReport(
    projectId: number,
    reportType: string,
    file: File
  ) {

    const formData = new FormData();

    formData.append(
      'project_id',
      projectId.toString()
    );

    formData.append(
      'report_type',
      reportType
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

  getReport(reportId: number) {

    return this.http.get<any>(
      `${this.apiUrl}/${reportId}`
    );
  }

  downloadReport(reportId: number) {

    return this.http.get(
      `${this.apiUrl}/${reportId}/download`,
      {
        responseType: 'blob'
      }
    );
  }
}