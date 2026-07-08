export interface ISidebarRoute {
    label: string,
    codesCanAccess: string[],
    rolesCanAccess: string[],
    hidden: boolean,
    status: boolean,
    routes: ISidebarChildrenRoute[]
}

interface ISidebarChildrenRoute {
    label: string,
    route: string,
    routeQuery: string[],
    class: string,
    codesCanAccess: string[],
    rolesCanAccess: string[],
    requiresLeader: boolean,
    status: boolean,
    routes: ISidebarGrandChildrenRoute[]
}

interface ISidebarGrandChildrenRoute {
    label: string,
    route: string,
    routeQuery: string[],
    class: string,
    codesCanAccess: string[],
    rolesCanAccess: string[],
    status: boolean
}

export interface ISidebarResponse {
    message: string;
    data: ISidebar;
}

export interface ISidebar {
    name: string
    hidden: boolean
    modules: ISidebarModules[]
}

export interface ISidebarModules {
    icon: string,
    name: string,
    route: string,
    routeQuery: string[],
    hidden: boolean,
    routes: ISidebarRoutes[]
}

export interface ISidebarRoutes {
    icon: string
    name: string,
    route: string,
    routeQuery: string[]
}
