export type Vec3 = [number, number, number];
export interface TechnicalReference {title:string;url:string;}
export interface Part { technicalReferences?:TechnicalReference[]; componentId?:string; id: string; label: string; sourcePrim: string; sourceIsland: number; confidence: string; description: string; materials: string[]; center: Vec3; bounds: [Vec3, Vec3]; explode: Vec3; originalFaces: number; displayFaces: number; }
export interface Inventory { title: string; sourceUrl: string; revision: string; author: string; license: string; sourceUpAxis: string; sourceMetersPerUnit: number; displayUnits: string; sourceMeshes: number; originalFaces: number; displayFaces: number; islandCount: number; bounds: [Vec3, Vec3]; materials: string[]; changes: string; parts: Part[]; }
export type ViewerMode = 'translate' | 'rotate' | 'scale' | 'inspect';
export interface ViewerHandle { focus: () => void; resetPart: () => void; resetAll: () => void; frame: () => void; getView: () => CameraView | null; setView: (view: CameraView) => void; }
export interface CameraView { position: Vec3; target: Vec3; }
export interface ComponentGroup { id: string; label: string; ids: string[]; description: string; confidence: string; technicalReferences?:TechnicalReference[]; }
export interface SharedView { v: number; asset: string; explosion: number; selected: string|null; group: string|null; car: boolean; isolate: boolean; context: boolean; camera?: CameraView; cutaway?: CutawaySettings; }
export interface CutawaySettings { enabled:boolean; axis:'x'|'y'|'z'; position:number; flipped:boolean; guide:boolean; }
