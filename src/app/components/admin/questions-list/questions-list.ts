import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-questions-list',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './questions-list.html',
  styleUrl: './questions-list.css',
})
export class QuestionsList {}
