export interface UpdateUser {
    firstName: string
    lastName: string
    username: string
}

export interface UpdatePassword {
    oldPassword: string
    newPassword: string
    confirmNewPassword: string
}

export interface UpdateAvatar {
    avatar: File
}

export interface UpdateAvatarResponse {
    message: string
    data: { avatarUrl: string }
}
