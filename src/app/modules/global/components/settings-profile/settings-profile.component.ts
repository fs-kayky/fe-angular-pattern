    import { Component, EventEmitter, inject, OnInit, Output, ViewChild } from '@angular/core';
    import { UsersService } from '../../services/users/users.service';
    import { ISigninData } from '../../interfaces/ISignin';
    import { LoadingComponent } from "../loading/loading.component";
    import { CommonModule } from '@angular/common';
    import { DialogModule } from 'primeng/dialog';
    import { ProfileOption } from '../../interfaces/IProfile';
    import { FloatLabel } from 'primeng/floatlabel';
    import { InputTextModule } from 'primeng/inputtext';
    import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
    import { ButtonModule } from 'primeng/button';
    import { ProfileService } from '../../services/profile/profile.service';
    import { MessageService } from 'primeng/api';
    import { FileUpload, FileUploadModule } from 'primeng/fileupload';
    import { AvatarModule } from 'primeng/avatar';
    import { ImageCroppedEvent, base64ToFile, ImageCropperComponent } from 'ngx-image-cropper';

    @Component({
        selector: 'app-settings-profile',
        imports: [LoadingComponent, CommonModule, DialogModule, FileUploadModule, AvatarModule, FloatLabel, InputTextModule, FormsModule,
            ReactiveFormsModule, ButtonModule, ImageCropperComponent],
        templateUrl: './settings-profile.component.html',
        styleUrl: './settings-profile.component.scss'
    })
    export class SettingsProfileComponent implements OnInit {
        private profileService = inject(ProfileService)
        private messageService = inject(MessageService)

        @Output() back = new EventEmitter<void>();

        @ViewChild('fileUpload') fileUpload!: FileUpload;

        isMobile = false;

        usersService = inject(UsersService);

        userData!: ISigninData | null;

        imageFile!: File | null;
        imagePreview!: string | null | undefined;

        isLoading: boolean = true
        updateNameLoading: boolean = false
        updateUsernameLoading: boolean = false
        updateAvatarLoading: boolean = false

        nameDialogVisible: boolean = false
        usernameDialogVisible: boolean = false
        avatarDialogVisible: boolean = false
        userEditForm!: any

        resizeAvatarVisible: boolean = false

        ngOnInit() {
            this.usersService.user$.subscribe((data) => {
                this.userData = data;
            });

            this.checkMobile();
            window.addEventListener('resize', () => this.checkMobile());

            this.userEditForm = new FormGroup({
                firstName: new FormControl(this.userData?.user.firstName, {
                    nonNullable: true,
                    validators: Validators.required
                }),
                lastName: new FormControl(this.userData?.user.lastName, {
                    nonNullable: true,
                    validators: Validators.required
                }),
                username: new FormControl(this.userData?.user.username, {
                    nonNullable: true,
                    validators: Validators.required
                }),
            });

            this.isLoading = false

        }

        get profileOptions(): ProfileOption[] {
            const user = this.userData?.user;

            return [
                {
                    icon: 'pi pi-camera',
                    label: 'Foto de Perfil',
                    class: ['top', 'clickable'],
                    specialOption: true,
                    action: () => this.handleUpdateAvatar()
                },
                {
                    icon: 'pi pi-id-card',
                    label: 'Nome',
                    value: `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim(),
                    action: () => this.hanldeUpdateName(),
                    class: ['clickable'],
                    disabled: true
                },
                {
                    icon: 'pi pi-at',
                    label: 'Nome de Usuário',
                    value: `${user?.username}`,
                    action: () => this.hanldeUpdateusername(),
                    class: ['clickable']
                },
                {
                    icon: 'pi pi-envelope',
                    label: 'E-mail',
                    value: user?.email,
                    class: ['disabled']
                },
                {
                    icon: 'pi pi-id-card',
                    label: "CPF",
                    value: `${user?.cpf || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-hashtag',
                    label: 'Matrícula',
                    value: `${user?.matricula || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-building',
                    label: 'Filial',
                    value: `${user?.filial || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-briefcase',
                    label: 'Cargo',
                    value: `${user?.jobTitle || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-file',
                    label: 'Tipo Contrato',
                    value: `${user?.jobType || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-sitemap',
                    label: 'Área',
                    value: `${user?.microArea || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-share-alt',
                    label: 'Macro Área',
                    value: `${user?.macroArea || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-user-plus',
                    label: 'É Líder?',
                    value: `${user?.leader || 'Não Consta'}`,
                    class: ['clickable', 'disabled']
                },
                {
                    icon: 'pi pi-calendar',
                    label: 'Data de Admissão',
                    value: `${user?.admissionDate || 'Não Consta'}`,
                    class: ['bottom', 'disabled']
                }
            ];
        }

        get avatarUrl() {

            if (this.userData?.user.avatarUrl) {
                return this.userData?.user.avatarUrl
            }

            return `https://ui-avatars.com/api/?name=${this.userData?.user?.firstName}+${this.userData?.user?.lastName}&background=0E574E&color=FFF&size=128&bold=true`

        }

        hanldeUpdateName() {
            this.nameDialogVisible = true
        }

        hanldeUpdateusername() {
            this.usernameDialogVisible = true
        }

        handleUpdateAvatar() {
            this.resizeAvatarVisible = false
            this.imageFile = null;
            this.imagePreview = null;
            this.avatarDialogVisible = true
        }

        async updateInfo() {

            this.updateNameLoading = true
            this.updateUsernameLoading = true

            const firstName = this.userEditForm.get('firstName')?.value
            const lastName = this.userEditForm.get('lastName')?.value
            const username = this.userEditForm.get('username')?.value

            const resp = await this.profileService.updateUser({ firstName, lastName, username })

            if (resp) {

                this.usersService.updateLocalUser({ firstName, lastName, username });
                this.messageService.add({ severity: 'success', summary: 'Informação Atualizada com sucesso!', detail: "Suas informações foram atualizadas com sucesso!" })

                this.usernameDialogVisible = false
                this.nameDialogVisible = false


            }

            this.updateNameLoading = false
            this.updateUsernameLoading = false

        }

        async updateAvatar() {

            this.updateAvatarLoading = true;

            if (!this.imageFile) {
                this.messageService.add({ severity: 'error', summary: 'Erro ao atualizar avatar.', detail: "Por favor, selecione uma imagem para atualizar seu avatar." })
                this.updateAvatarLoading = false;
                return;
            }

            const response = await this.profileService.updateAvatar(this.imageFile);

            if (response) {
                this.usersService.updateLocalUser({ avatarUrl: response });
                this.messageService.add({ severity: 'success', summary: 'Avatar atualizado com sucesso!', detail: "Seu avatar foi atualizado com sucesso!" })
                this.avatarDialogVisible = false;
            }

            this.updateAvatarLoading = false;
        }

        confirmPhoto() {

            this.resizeAvatarVisible = false

        }

        triggerUpload() {
            if (this.fileUpload && this.fileUpload.basicFileInput) {
                this.fileUpload.basicFileInput.nativeElement.click();
            }
        }

        goBack() {
            this.back.emit();
        }

        checkMobile() {
            this.isMobile = window.innerWidth < 768;
        }

        selectedAvatarFile: File | null = null; // arquivo original selecionado (antes do crop)

        private lastObjectUrl: string | null = null; // pra revogar URL antiga

        onFileSelect(file: File) {
            this.cleanupObjectUrl();

            this.selectedAvatarFile = file; // agora o cropper usa isso
            this.imageFile = null;          // só habilita "Atualizar" após crop
            this.imagePreview = null;       // preview passa a ser o recorte

            this.resizeAvatarVisible = true

        }

        onImageCropped(event: ImageCroppedEvent) {
            if (!event.blob) return;

            const url = (event as any).objectUrl ?? URL.createObjectURL(event.blob);

            this.cleanupObjectUrl();
            this.lastObjectUrl = url;

            // preview no p-avatar
            this.imagePreview = url;

            // arquivo final pra upload
            this.imageFile = new File([event.blob], 'avatar.webp', {
                type: event.blob.type || 'image/webp',
            });
        }

        private cleanupObjectUrl() {
            if (this.lastObjectUrl) {
                URL.revokeObjectURL(this.lastObjectUrl);
                this.lastObjectUrl = null;
            }
        }

        onAvatarDialogHide() {
            this.selectedAvatarFile = null;
            this.imageFile = null;
            this.imagePreview = null;
            this.cleanupObjectUrl();
        }
    }
