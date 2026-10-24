export type Vec3 = [number, number, number];
export interface Part { id: string; label: string; sourcePrim: string; sourceIsland: number; confidence: string; description: string; materials: string[]; center: Vec3; bounds: [Vec3, Vec3]; explode: Vec3; originalFaces: number; displayFaces: number; }
export interface Inventory { title: string; sourceUrl: string; revision: string; author: string; license: string; sourceUpAxis: string; sourceMetersPerUnit: number; displayUnits: string; sourceMeshes: number; originalFaces: number; displayFaces: number; islandCount: number; bounds: [Vec3, Vec3]; materials: string[]; changes: string; parts: Part[]; }
export type ViewerMode = 'translate' | 'rotate' | 'scale' | 'inspect';
export interface ViewerHandle { focus: () => void; resetPart: () => void; resetAll: () => void; frame: () => void; }
