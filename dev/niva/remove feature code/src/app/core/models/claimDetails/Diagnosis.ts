export interface Diagnosis {
    "name": string,
    "entityId": string,
    "standardName": string,
    "documentUrl": string,
    "referenceToDocument": number,
    "pageNumber": number,
    "x": number,
    "y": number,
    "width": number,
    "height": number,
    "pageWidth": number,
    "pageHeight": number,
    "foundIn": string,
    "found": boolean,
    "icdcode": string
}