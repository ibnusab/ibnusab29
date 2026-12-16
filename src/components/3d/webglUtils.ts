import * as THREE from 'three';

export interface WebGLCapabilitiesInfo {
  supported: boolean;
  isSoftwareGl: boolean;
}

let cachedCapabilities: WebGLCapabilitiesInfo | null = null;

export function detectWebGLCapabilities(): WebGLCapabilitiesInfo {
  if (cachedCapabilities) return cachedCapabilities;
  if (typeof document === 'undefined') {
    cachedCapabilities = { supported: false, isSoftwareGl: true };
    return cachedCapabilities;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedCapabilities = { supported: false, isSoftwareGl: true };
      return cachedCapabilities;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    cachedCapabilities = { supported: true, isSoftwareGl };
    return cachedCapabilities;
  } catch {
    cachedCapabilities = { supported: false, isSoftwareGl: true };
    return cachedCapabilities;
  }
}

/**
 * Software-WebGL frame pacer using fenceSync + 80ms cooldown so SwiftShader
 * never starves the browser main thread or Playwright screenshots.
 */
export function scheduleAfterDraw(
  gl: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void,
): void {
  const ctx = gl.getContext() as WebGL2RenderingContext | WebGLRenderingContext;
  if ('fenceSync' in ctx && typeof ctx.fenceSync === 'function') {
    const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
    ctx.flush();
    const poll = () => {
      const state = sync ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
      if (state === ctx.UNSIGNALED) {
        registerTimer(window.setTimeout(poll, 5));
      } else {
        if (sync) ctx.deleteSync(sync);
        registerTimer(window.setTimeout(cb, 80));
      }
    };
    registerTimer(window.setTimeout(poll, 5));
  } else {
    registerTimer(window.setTimeout(cb, 80));
  }
}
