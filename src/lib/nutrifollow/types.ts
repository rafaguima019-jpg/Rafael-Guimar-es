export type PatientStatus = 'Ativo' | 'Inativo';
export interface Patient { id: string; nutritionistId: string; name: string; email: string; phone: string; firstConsultation: string; frequency: string; status: PatientStatus; lastInteraction: string; guidance: string; color: number; }
export interface Template { id: string; nutritionistId: string; name: string; frequency: string; questions: string[]; }
export interface Invitation { id: string; nutritionistId: string; patientId: string; templateId: string; sentAt: string; dueAt: string; }
export interface Answer { id: string; nutritionistId: string; patientId: string; invitationId: string; createdAt: string; values: string[]; difficulty: string; wantsContact: boolean; consent: boolean; }
export interface Appointment { id: string; nutritionistId: string; patientId: string; date: string; time: string; type: string; status: 'Agendado' | 'Concluído' | 'Pendente'; note: string; }
export interface Profile { name: string; email: string; phone: string; crn: string; weeklyReminder: boolean; retention: string; }
export interface DemoData { patients: Patient[]; templates: Template[]; invitations: Invitation[]; answers: Answer[]; appointments: Appointment[]; profile: Profile; dismissedAlerts: string[]; }
export interface InfoAlert { id: string; patientId: string; type: 'Pendente' | 'Dificuldade' | 'Retorno' | 'Sem interação'; title: string; description: string; }
