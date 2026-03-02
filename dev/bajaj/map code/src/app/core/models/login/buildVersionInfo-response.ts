export interface BuildVersionInfoResponse {
    id: string,
    frontendVersion: string,
    frontendRemarks: string,
    backendVersion: string,
    backendRemarks: string,
    newReleaseDate: string,
    versionUpdatedDate: string,
    currentBuild: boolean,

}
