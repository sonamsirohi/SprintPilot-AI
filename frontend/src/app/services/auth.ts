import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private apiUrl = 'http://127.0.0.1:8000/api/auth';

  constructor(private http: HttpClient) {}

  register(userData: {
    name: string;
    email: string;
    password: string;
  }): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/register`,
      userData
    );
  }

  login(email: string, password: string): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/login`,
      {
        email: email,
        password: password
      }
    );
  }

  getCurrentUser(): Observable<any> {

    const token = localStorage.getItem('access_token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.get(
      `${this.apiUrl}/me`,
      { headers }
    );
  }

  uploadProfilePhoto(file: File): Observable<any> {

    const token = localStorage.getItem('access_token');

    const formData = new FormData();

    formData.append('file', file);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post(
      `${this.apiUrl}/profile-photo`,
      formData,
      { headers }
    );
  }

  deleteProfilePhoto(): Observable<any> {

    const token = localStorage.getItem('access_token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.delete(
      `${this.apiUrl}/profile-photo`,
      { headers }
    );
  }
  deleteAccount(): Observable<any> {

  const token =
    localStorage.getItem('access_token');

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  return this.http.delete(
    `${this.apiUrl}/account`,
    { headers }
  );

}
}