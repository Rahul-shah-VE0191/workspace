export interface LoginResponse {
    token: string,
    email: string,
    status: string,
    role: number,
    userid: string,
    type: string,
    roleName: string
    refreshToken: string,
}
