export interface ISigninRequest {
    username: string,
    password: string
}

export interface ISigninResponse {
    message: string,
    data: ISigninData
}

export interface ISigninData {
    user: {
        accessId: number;
        active: boolean;
        email: string;
        username: string;
        firstName: string;
        lastName: string;
        cpf: string;
        matricula: string;
        filial: string;
        jobTitle: string;
        jobType: string;
        microArea: string;
        macroArea: string;
        leader: string;
        admissionDate: string;
        approvalCode: string;
        avatarUrl: string;
        projects: ProjectRole[];
    }
}

export interface ProjectRole {
    name: string;
    role: string;
}
