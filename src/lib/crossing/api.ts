import type { WebGLRenderer, Scene, PerspectiveCamera, Vector3, Texture } from 'three'
export interface Frame {
  /** seconds clamped to 0.05, elapsed seconds in chapter */
  dt:number; time:number
  /** Foreground delta for media playback, independent of the physics step. */
  mediaDt?:number
  now?:number;pressedAt?:number
  /** Discrete archive turns or sideways dodges, independent of stick axes. */
  pageTurns?:number
  looking?:boolean
  /** camera forward / right, normalized components -1..1. positive yaw looks left (-Z default) */
  forward:number; right:number; run:boolean; use:boolean; pressed:boolean; light:boolean; skip:boolean
}
export interface World {
  cycle?:number
  form?:(key:string,extra:number)=>void
  victory?:(key:string)=>void
  /** Cancels asset transfers when the player leaves DOMAIN. */
  signal?:AbortSignal
  /** Optional direct interaction within a directed camera shot. */
  gaze?:{
   turn:(yaw:number,pitch:number)=>void
   signal:number
   hit:(x:number,y:number,width:number,height:number)=>boolean
  }
  /** An early skip carries no lamp. A completed rescue survives a later skip. */
  beacon?:'amber'|'jade'
  mach?:number; kph?:number; speedLimit?:number; trip?:number; focus?:number; beam?:number; actions?:{label:string;run:()=>void}[]
  interference?:number
  audio?:{musicBus:GainNode;forestMix?:(cue:'voice'|'strike'|'reset')=>void;narrator?:GainNode;face?:(actor:import('./performance').Role)=>import('./performance').Expression|undefined
    italianCast?:()=>boolean;vocalPower?:()=>number;linePower?:(key:string)=>number|undefined;lineTimbre?:(key:string)=>number;takeLength?:(key?:string)=>number|undefined
    prepareRewind?:(owner:AbortSignal)=>void;rewindTime?:()=>number|undefined
    immersion?:(depth:number)=>void;ctx:AudioContext;fx:GainNode;noise:AudioBuffer;raveTime?:()=>number|undefined;stare?:(amount:number)=>void;aperture?:(open:number)=>void}
  ui?:HTMLElement
  exit?:()=>void
  finishChapter?:()=>void
  boardFlight?:()=>void
  flightFiles?:ReturnType<typeof import('./flight-files').flightFiles>
  scene:Scene; lang?:string; touch:boolean; camera:PerspectiveCamera; high:boolean; reduced:boolean; mild:boolean; it:boolean
  /** navigation state in meters. Engine sets camera using pos + eye at end unless cinematic=true */
  /** Assisted flight owns orientation until arrival or manual input. */
  guiding?:boolean
  pos:Vector3; driving?:boolean; headlight?:boolean; yaw:number; pitch:number; eye:number; cinematic:boolean; speed:number; hp:number
  /** use each frame if needed, returns whether move succeeded. Defaults to normal walk/sprint. x and z are proposed new center */
  move:(f:Frame,canWalk:(x:number,z:number)=>boolean,walk?:number,sprint?:number)=>boolean
  hurt:(amount:number)=>void
  hud:(objective:string,detail?:string,action?:string)=>void
  line:(key:string,seconds?:number,seek?:number,caption?:string)=>void
  say:(line:string,seconds?:number,key?:string)=>void
  sound:(kind:'chime'|'impact'|'growl'|'step'|'click'|'rush'|'pulse',pan?:number)=>void
  music:(name:string,lead?:string)=>void
  project?:(position:number,playing:boolean)=>void
  /** Synchronized with the projector. Absent outside a screening. */
  screening?:{fraction:number;subtitle:string;paused:boolean;accent:number}
  /** Save a JSON-serializable resumable chapter state. Sparse checkpoints only. */
  checkpoint:(data:unknown)=>void
  done:()=>void
}
export type Level={resume?:(now:number)=>void;programme?:(panel:HTMLElement)=>void;defeat?:(elapsed:number)=>void;pause?:()=>void;opening?:Generator<void,void>; warmup?:(renderer:WebGLRenderer)=>void; beforeRender?:(renderer:WebGLRenderer)=>void; ready?:Promise<Texture[]>; tick:(f:Frame)=>void; dispose?:()=>void}
export type Factory=(w:World,resume?:any)=>Level
