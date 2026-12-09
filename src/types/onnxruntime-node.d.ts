declare module 'onnxruntime-node' {
  export class Tensor {
    readonly data: Float32Array | Uint8Array | Int32Array;
    readonly dims: readonly number[];
    readonly type: string;
    constructor(type: string, data: Float32Array | Uint8Array | Int32Array, dims: readonly number[]);
  }

  export class InferenceSession {
    readonly inputNames: readonly string[];
    readonly outputNames: readonly string[];
    static create(path: string): Promise<InferenceSession>;
    run(feeds: Record<string, Tensor>): Promise<Record<string, Tensor>>;
  }
}
