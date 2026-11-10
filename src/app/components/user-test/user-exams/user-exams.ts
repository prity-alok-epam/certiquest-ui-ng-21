
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserExam } from '../../../models/exam-models';
import { Exam } from '../../../services/exam';

@Component({
  selector: 'app-user-exams',
  imports: [CommonModule],
  templateUrl: './user-exams.html',
  styleUrl: './user-exams.css',
})
export class UserExams implements OnInit {

  userExams: UserExam[] = [];

  // Temporary User ID until authentication is implemented
  userId: number = 3;

  constructor(
    private examService: Exam,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserExams();
  }

  loadUserExams(): void {
    console.log('Fetching exams for User ID:', this.userId);

    this.examService.getUserExams(this.userId).subscribe({
      next: (data) => {
        console.log('User Exams API Response:', data);
        this.userExams = data;
      },
      error: (error) => {
        console.error('Error fetching user exams:', error);
      }
    });
  }

  resumeExam(examId: number): void {
    this.router.navigate(['/exam'], {
      state: { examId },
      queryParams: { examId }
    });
  }

  takeToCompletedExam(examId: number): void {
    this.router.navigate(['/exam/view-result'], {
      state: { examId },
      queryParams: { examId }
    });
  }
}
