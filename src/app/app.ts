import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Workshop } from './models/workshop';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  imports: [ButtonModule, TableModule, TagModule, ReactiveFormsModule, DialogModule, InputTextModule, SelectModule, DatePickerModule, InputNumberModule, CheckboxModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  // 1. שדות (משתנים) של המחלקה
  workshops: Workshop[] = [
    { id: 1, name: 'צילום למתחילות', category: 'art', date: '2027-01-15', maxParticipants: 20, isActive: true },
    { id: 2, name: 'אפיה ביתית', category: 'cooking', date: '2027-02-02', maxParticipants: 15, isActive: true },
    { id: 3, name: 'ארגון זמן', category: 'skills', date: '2027-02-18', maxParticipants: 25, isActive: false },
    { id: 4, name: 'Node.js Essentials', category: 'Backend Development', date: '2023-11-05', maxParticipants: 30, isActive: true },
    { id: 5, name: 'TypeScript Masterclass', category: 'Programming', date: '2023-12-10', maxParticipants: 20, isActive: false },
  ];

  workshopForm: FormGroup;

  categories = [
  { label: 'אומנות', value: 'art' },
  { label: 'בישול', value: 'cooking' },
  { label: 'כישורי חיים', value: 'skills' }
  ];
  
  dialogVisible = false;
  isEditMode = false;
  editingId?: number;
  
  constructor(private fb: FormBuilder) {
    this.workshopForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      date: ['', Validators.required],
      maxParticipants: [1, [Validators.required, Validators.min(1)]],
      isActive: [true],
    });
  }

  // 3. פונקציות
  get activeCount(): number {
    return this.workshops.filter(workshop => workshop.isActive).length;
  }

  askToDelete(workshop: Workshop): void {
    const confirmation = window.confirm(`Are you sure you want to delete the workshop "${workshop.name}"?`);
    if (confirmation) {
      this.workshops = this.workshops.filter(w => w.id !== workshop.id);
    }
  }

  // בודקת אם להציג שגיאה בשדה: רק אם השדה לא תקין והמשתמשת כבר נגעה בו
  isInvalid(field: string): boolean {
    const control = this.workshopForm.get(field);
    return !!control && control.invalid && control.touched;
  }

  // הוספה: טופס ריק
  openAddDialog(): void {
    this.isEditMode = false;
    this.editingId = undefined;
    this.dialogVisible = true;
    this.workshopForm.reset({
      name: '',
      category: '',
      date: '',
      maxParticipants: 1,
      isActive: true
    });
  }

  // עריכה: הטופס מתמלא בנתוני הסדנה שנבחרה
  openEditDialog(workshop: Workshop): void {
    this.isEditMode = true;
    this.editingId = workshop.id;
    this.workshopForm.reset({
      ...workshop,
      date: this.toDate(workshop.date), // ה-datepicker עובד עם Date, לא עם מחרוזת
    });
    this.dialogVisible = true;
  }

  saveWorkshop(): void {
    if (this.workshopForm.invalid) {
      this.workshopForm.markAllAsTouched();
      return;
    }

    const formValue = this.workshopForm.value;
    const date = this.toDateString(formValue.date);

    if (this.isEditMode) {
      // עריכה: מחליפים את הסדנה הקיימת
      this.workshops = this.workshops.map(w =>
        w.id === this.editingId ? { ...formValue, id: w.id, date } : w
      );
    } else {
      // הוספה: יוצרים סדנה חדשה עם id חדש ושמים אותה בראש הרשימה כדי שתופיע מיד
      const newId = this.workshops.length > 0 ? Math.max(...this.workshops.map(w => w.id)) + 1 : 1;
      this.workshops = [{ ...formValue, id: newId, date }, ...this.workshops];
    }

    this.dialogVisible = false;
  }

  // ממירה מחרוזת כמו 2027-01-15 לאובייקט Date
  private toDate(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  // ממירה Date למחרוזת בפורמט 2027-01-15, כמו שאר הסדנאות
  private toDateString(value: Date | string): string {
    if (typeof value === 'string') return value;
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${value.getFullYear()}-${month}-${day}`;
  }
}
