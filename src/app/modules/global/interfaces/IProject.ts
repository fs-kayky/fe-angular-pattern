export interface IProjectData {
  projectId: number,
  active: boolean,
  name: string,
  description: string,
  siteLink: string,
  imageLink: string,
  getAllEndpoint: string,
  createdAt: string,
  updatedAt: string,
  userReferenceId: number
}

export interface IProjectsResponse {
  message: string,
  data: IProjectData[]
}

export interface IProjectAdminData {
    id: number,
    active: boolean,
    name: string,
    description: string,
    siteLink: string,
    imageLink: string,
    createdAt: string,
    updatedAt: string | null
}

export interface IProjectAdminResponse {
  message: string,
  data: IProjectAdminData[]
}

export interface ICreateProject {
  description: string,
  name: string,
  siteLink: string,
  imageLink: string,
  sortOrder: number,
  getAllEndpoint: string
}

export interface ICreateProjectResponse {
    message: string,
    data: IProjectAdminData
}

export interface IEditProject {
  active: boolean,
  description: string,
  name: string,
  siteLink: string,
  imageLink: string
}

export interface IEditProjectResponse {
  message: string,
  data: IProjectAdminData
}

export interface IDeleteProjectResponse {
  message: string,
  data: any
}
