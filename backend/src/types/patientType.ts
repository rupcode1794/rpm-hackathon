export interface IPatient {
    name: string,
    contactPhone: string,
    location: string,
    description?: string,
    patientAge: number,
    height: number,
    weight: number,
    password: string,
    createdAt: Date
}