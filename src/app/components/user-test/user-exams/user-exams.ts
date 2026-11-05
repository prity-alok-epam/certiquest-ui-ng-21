import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserExam } from '../../../models/exam-models';
import { Login } from '../../../services/login';
import { Exam } from '../../../services/exam';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-user-exams',
  imports: [CommonModule],
  templateUrl: './user-exams.html',
  styleUrl: './user-exams.css',
})
export class UserExams {
  userExams: UserExam[] = [];
  userId: number = 0;

  constructor(private examService: Exam, private router: Router,
    private loginService: Login
  ) {}

  ngOnInit(): void {
    // this.userId = this.loginService.userId;

    const userId = this.userId; // Replace with actual user ID
    this.examService.getUserExams(userId).subscribe((data) => {
      this.userExams = data;
    });
  }

  resumeExam(examId: number): void {
    this.router.navigate(['/exam'], { state: { examId }, queryParams: { examId } });
  }
  takeToCompletedExam(examId: number): void {
    this.router.navigate(['/exam/view-result'], { state: { examId }, queryParams: { examId } });
  }
}
