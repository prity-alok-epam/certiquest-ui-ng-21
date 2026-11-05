import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Login } from '../../services/login';
import { Claim } from '../../models/claim';

@Component({
  selector: 'app-view-claims',
  imports: [CommonModule],
  templateUrl: './view-claims.html',
  styleUrl: './view-claims.css',
})
export class ViewClaims {
  claims: Claim[] = [];

  constructor(private loginService: Login) {}
  ngOnInit(): void {
    //To subscribe for claims
    this.loginService.claims$.subscribe((c) => {
      this.claims = c;     
    });
  }
}
