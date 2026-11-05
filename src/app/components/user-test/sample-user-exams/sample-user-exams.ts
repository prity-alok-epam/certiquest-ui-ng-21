import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserExam } from '../../../models/exam-models';
import { Exam } from '../../../services/exam';
import { Login } from '../../../services/login';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-sample-user-exams',
  imports: [DatePipe, CommonModule],
  templateUrl: './sample-user-exams.html',
  styleUrl: './sample-user-exams.css',
})
export class SampleUserExams {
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
}
