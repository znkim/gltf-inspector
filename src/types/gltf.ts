import type { AnimationClip, BufferGeometry, Camera, Material, Object3D, Texture } from 'three';
import type { AssetBundle, LoadedTileInfo } from '../loaders/AssetBundle';
import type { I3dmOrientation } from '../loaders/I3dmInstancing';
import type { InspectionIndex } from '../inspection/InspectionIndex';
import type { CoordinateAnalysis } from '../inspection/CoordinateAnalyzer';

export type GltfJsonValue = null | boolean | number | string | GltfJsonValue[] | GltfJsonObject;
export type GltfJsonObject = { [key: string]: GltfJsonValue | undefined };

export interface GltfNodeDef extends GltfJsonObject {
  name?: string;
  children?: number[];
  mesh?: number;
  skin?: number;
  matrix?: number[];
  translation?: number[];
  rotation?: number[];
  scale?: number[];
}

export interface GltfAccessorDef extends GltfJsonObject {
  bufferView?: number;
  byteOffset?: number;
  componentType: number;
  normalized?: boolean;
  count: number;
  type: string;
  max?: number[];
  min?: number[];
}

export interface GltfPrimitiveDef extends GltfJsonObject {
  attributes?: Record<string, number>;
  indices?: number;
  material?: number;
  mode?: number;
  extensions?: GltfJsonObject;
}

export interface GltfMeshDef extends GltfJsonObject {
  name?: string;
  primitives?: GltfPrimitiveDef[];
}

export interface GltfMaterialDef extends GltfJsonObject {
  name?: string;
}

export interface SourceGltfDocument {
  json: GltfJsonObject;
  scenes: GltfJsonValue[];
  nodes: GltfNodeDef[];
  meshes: GltfMeshDef[];
  primitives: Array<{ meshIndex: number; primitiveIndex: number; primitive: GltfPrimitiveDef }>;
  accessors: GltfAccessorDef[];
  bufferViews: GltfJsonValue[];
  buffers: GltfJsonValue[];
  materials: GltfMaterialDef[];
  textures: GltfJsonValue[];
  images: GltfJsonValue[];
  samplers: GltfJsonValue[];
  animations: GltfJsonValue[];
  skins: GltfJsonValue[];
  extensionsUsed: string[];
  extensionsRequired: string[];
}

export interface RuntimeGltfScene {
  scene: Object3D;
  scenes: Object3D[];
  animations: AnimationClip[];
  cameras: Camera[];
  decodedGeometries: BufferGeometry[];
  decodedMaterials: Material[];
  decodedTextures: Texture[];
}

export type IssueSeverity = 'error' | 'warning' | 'info' | 'hint';

export interface InspectorIssue {
  id: string;
  severity: IssueSeverity;
  code: string;
  message: string;
  pointer?: string;
  resource?: string;
}

export interface PerformanceMetrics {
  fileSize: number;
  totalResourceSize: number;
  parseTimeMs: number;
  totalLoadTimeMs: number;
  sceneObjectCount: number;
  meshCount: number;
  primitiveCount: number;
  triangleCount: number;
  vertexCount: number;
  gaussianSplatCount: number;
  voxelCellCount: number;
  drawCalls: number;
  materialCount: number;
  textureCount: number;
  estimatedGeometryMemory: number;
  rendererInfo?: {
    calls: number;
    triangles: number;
    points: number;
    lines: number;
  };
}

export interface ValidationReport {
  errors: number;
  warnings: number;
  infos: number;
  hints: number;
  issues: InspectorIssue[];
}

export interface TileSummary {
  key: string;
  info: LoadedTileInfo;
  instances: {
    count: number;
    orientation: I3dmOrientation;
    hasScale: boolean;
    recenterOffset: [number, number, number] | null;
  } | null;
}

export interface LoadedAsset {
  bundle: AssetBundle;
  tile: TileSummary | null;
  source: SourceGltfDocument;
  runtime: RuntimeGltfScene;
  inspection: InspectionIndex;
  validation: ValidationReport | null;
  coordinateAnalysis: CoordinateAnalysis;
  issues: InspectorIssue[];
  performance: PerformanceMetrics;
  originalModel: Object3D;
}

export type RenderMode =
  | 'pbr'
  | 'unlit'
  | 'vertex-color'
  | 'base-color'
  | 'wireframe-white'
  | 'wireframe-overlay'
  | 'triangle-color'
  | 'world-normal'
  | 'eye-normal'
  | 'world-normal-map'
  | 'eye-normal-map'
  | 'normal-texture'
  | 'linear-depth'
  | 'face-orientation'
  | 'uv-color'
  | 'uv-checker'
  | 'material-id'
  | 'node-id';

export type LightingMode = 'studio' | 'neutral' | 'bright' | 'camera-flash' | 'spotlight' | 'three-point' | 'flat' | 'none';

export type HdriEnvironmentMode = 'hdri-studio' | 'hdri-interior' | 'hdri-city' | 'hdri-sky' | 'hdri-sunset' | 'hdri-night';

export type EnvironmentMode = 'none' | 'studio' | 'day' | 'sunset' | 'night' | 'room' | HdriEnvironmentMode;

export type RenderStateOverrideMode = 'default' | 'enabled' | 'disabled';

export interface RenderStateOverrides {
  doubleSided: RenderStateOverrideMode;
  depthTest: RenderStateOverrideMode;
  depthWrite: RenderStateOverrideMode;
}
