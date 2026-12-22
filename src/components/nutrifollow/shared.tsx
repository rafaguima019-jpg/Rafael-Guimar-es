import { Link } from '@tanstack/react-router';
import { ArrowUpRight, ChevronDown, Plus, Search, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { initials } from '@/lib/nutrifollow/rules';
import type { Patient } from '@/lib/nutrifollow/types';
export function Button({children,onClick,secondary=false,type='button',disabled=false}:{children:ReactNode;onClick?:()=>void;secondary?:boolean;type?:'button'|'submit';disabled?:boolean}){return <button type={type} disabled={disabled} onClick={onClick} className={`btn ${secondary?'btn-secondary':''}`}>{children}</button>;}
export function PageHeader({title,description,children,eyebrow}:{title:string;description:string;children?:ReactNode;eyebrow?:string}){return <div className="page-heading"><div>{eyebrow&&<p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1><p className="subtext">{description}</p></div><div className="heading-actions">{children}</div></div>;}
export function Card({children,className='',title,description,action}:{children:ReactNode;className?:string;title?:string;description?:string;action?:ReactNode}){return <section className={`panel ${className}`}>{title&&<div className="panel-head"><div><h2>{title}</h2>{description&&<p className="subtext small">{description}</p>}</div>{action}</div>}{children}</section>;}
export function Avatar({patient,small=false}:{patient:Pick<Patient,'name'|'color'>;small?:boolean}){return <span className={`avatar avatar-${patient.color} ${small?'avatar-small':''}`}>{initials(patient.name)}</span>;}
export function Badge({children,tone='green'}:{children:ReactNode;tone?:string}){return <span className={`badge badge-${tone}`}><span className="badge-dot"/>{children}</span>;}
export function Example(){return null;}
export function Field({label,children}:{label:string;children:ReactNode}){return <label className="field"><span>{label}</span>{children}</label>;}
export function Choice({value,onChange,options,label,labels}:{value:string;onChange:(v:string)=>void;options:string[];label:string;labels?:Record<string,string>}){return <Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="choice"><SelectValue/></SelectTrigger><SelectContent>{options.map(o=><SelectItem key={o} value={o}>{labels?.[o]||o}</SelectItem>)}</SelectContent></Select>;}
export function Modal({open,onClose,title,description,children}:{open:boolean;onClose:()=>void;title:string;description?:string;children:ReactNode}){return <Dialog open={open} onOpenChange={v=>!v&&onClose()}><DialogContent className="nf-dialog"><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description||'Preencha os dados abaixo.'}</DialogDescription></DialogHeader>{children}</DialogContent></Dialog>;}
export function Empty({title='Nenhum resultado encontrado',description='Tente ajustar sua busca ou fazer um novo cadastro.'}:{title?:string;description?:string}){return <div className="empty"><Search size={26}/><h3>{title}</h3><p>{description}</p></div>;}
export function PatientLink({patient}:{patient:Patient}){return <Link to="/pacientes/$id" params={{id:patient.id}} className="patient-name"><Avatar patient={patient}/><span><strong>{patient.name}</strong><small>{patient.email}</small></span></Link>;}
export { ArrowUpRight, ChevronDown, Plus, Search, X };
