import { MessageService } from 'primeng/api';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { LoadingComponent } from "../loading/loading.component";
import { ProfileOption } from '../../interfaces/IProfile';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ProfileService } from '../../services/profile/profile.service';
import { PasswordModule } from 'primeng/password';

@Component({
    selector: 'app-settings-password',
    imports: [LoadingComponent, CommonModule, DialogModule, FloatLabel, InputTextModule, FormsModule, ReactiveFormsModule, ButtonModule, PasswordModule],
    templateUrl: './settings-password.component.html',
    styleUrl: './settings-password.component.scss'
})
export class SettingsPasswordComponent implements OnInit {

    @Output() back = new EventEmitter<void>();

    profileService = inject(ProfileService)
    private messageService = inject(MessageService)

    isLoading: boolean = false
    passwordDialogVisible: boolean = false

    updatePasswordLoadign: boolean = false
    UpdatePasswordForm!: FormGroup

    isMobile: boolean = false

    passwordRules = {
        hasUppercase: false,
        hasLowercase: false,
        hasNumber: false,
        hasSpecial: false,
        passwordsMatch: false
    };


    ngOnInit(): void {

        this.checkMobile();
        window.addEventListener('resize', () => this.checkMobile());

        this.UpdatePasswordForm = new FormGroup({
            actualPassword: new FormControl('', {
                nonNullable: true,
                validators: [Validators.required]
            }),
            newPassword: new FormControl('', {
                nonNullable: true,
                validators: [
                    Validators.required,
                    this.passwordValidator()
                ]
            }),
            confirmNewPassword: new FormControl('', {
                nonNullable: true,
                validators: [Validators.required]
            }),
        }, {
            validators: this.matchPasswordsValidator()
        });

        this.UpdatePasswordForm.valueChanges.subscribe(() => {

            const newPassword =
                this.UpdatePasswordForm.get('newPassword')?.value || '';

            const confirmPassword =
                this.UpdatePasswordForm.get('confirmNewPassword')?.value || '';

            this.validatePasswordRules(newPassword);

            this.passwordRules.passwordsMatch =
                newPassword.length > 0 &&
                confirmPassword.length > 0 &&
                newPassword === confirmPassword;
        });

    }

    get profileOptions(): ProfileOption[] {

        return [
            {
                icon: 'pi pi-unlock',
                label: 'Senhas',
                value: 'Edite suas informações de acesso.',
                class: ['top', 'bottom', 'clickable'],
                action: () => this.handleUpdatePassword()
            },
        ];
    }

    handleUpdatePassword() {

        this.passwordDialogVisible = true

    }

    async updatePassword() {

        if (this.UpdatePasswordForm.invalid) {
            this.UpdatePasswordForm.markAllAsTouched();
            return;
        }

        this.updatePasswordLoadign = true;

        const oldPassword = this.UpdatePasswordForm.get('actualPassword')?.value
        const newPassword = this.UpdatePasswordForm.get('newPassword')?.value
        const confirmNewPassword = this.UpdatePasswordForm.get('confirmNewPassword')?.value

        const resp = await this.profileService.updatePassword({ oldPassword, newPassword, confirmNewPassword })

        if (resp) {

            this.messageService.add({ severity: 'success', summary: 'Informação Atualizada com sucesso!', detail: "Suas informações foram atualizadas com sucesso!" })
            this.passwordDialogVisible = false

        }

        this.updatePasswordLoadign = false

    }

    private validatePasswordRules(password: string): void {
        this.passwordRules.hasUppercase = /[A-Z]/.test(password);
        this.passwordRules.hasLowercase = /[a-z]/.test(password);
        this.passwordRules.hasNumber = /[0-9]/.test(password);
        this.passwordRules.hasSpecial = /[^A-Za-z0-9]/.test(password);
    }

    private passwordValidator(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value || '';

            const valid =
                /[A-Z]/.test(value) &&
                /[a-z]/.test(value) &&
                /[0-9]/.test(value) &&
                /[^A-Za-z0-9]/.test(value);

            return valid ? null : { invalidPassword: true };
        };
    }

    private matchPasswordsValidator(): ValidatorFn {
        return (group: AbstractControl): ValidationErrors | null => {
            const newPassword = group.get('newPassword')?.value;
            const confirmNewPassword = group.get('confirmNewPassword')?.value;

            if (!newPassword || !confirmNewPassword) return null;

            return newPassword === confirmNewPassword
                ? null
                : { passwordMismatch: true };
        };
    }

    goBack() {
        this.back.emit();
    }

    checkMobile() {
        this.isMobile = window.innerWidth < 768;
    }

}
