// A light temporal upscaler for weak graphics chips, built on Three.js's own TAAUNode:
// the scene is drawn small with a slightly shifted camera each frame, and the frames add up to a sharp full-size picture.
import { Texture, HalfFloatType, UnsignedInt101111Type, RGBFormat, Vector2, RenderTarget, RendererUtils, QuadMesh, NodeMaterial } from 'three/webgpu';
import { Fn, float, vec2, vec4, uv, ivec2, texture, context, luminance, exp, max, min, mix, clamp, select, passTexture, OnBeforeRenderPipeline, OnAfterRenderPipeline } from 'three/tsl';
import TAAUNode from 'three/addons/tsl/display/TAAUNode.js';
const quad = new QuadMesh(), size = new Vector2(); let state;
const squash = c => c.div(luminance(c).add(1)), open = c => c.div(max(float(1).sub(luminance(c)), .02));
class LightTAAU extends TAAUNode {
  static get type() { return 'LightTAAU'; }
  constructor(b, d, v, c) {
    super(b, d, v, c); this._historyRenderTarget.dispose(); this._historyRenderTarget = new RenderTarget(1, 1, { depthBuffer: false, type: HalfFloatType });
    this._textureNode = passTexture(this, this._resolveRenderTarget.texture);
  }
  slim(r) { if (this._slim !== undefined) return; this._slim = !!r.hasFeature?.('rg11b10ufloat-renderable'); if (this._slim) for (const t of [this._historyRenderTarget, this._resolveRenderTarget]) { t.texture.type = UnsignedInt101111Type; t.texture.format = RGBFormat; } }
  dims() { const t = this.beautyNode.renderTarget.texture; return [t.width, t.height]; }
  updateBefore({ renderer }) {
    this.slim(renderer); const [w, h] = this.dims(), o = renderer.getDrawingBufferSize(size), H = this._historyRenderTarget, R = this._resolveRenderTarget; state = RendererUtils.resetRendererState(renderer, state);
    if (H.width !== o.width || H.height !== o.height) { this.setSize(o.width, o.height); renderer.initRenderTarget(H); renderer.initRenderTarget(R); renderer.setRenderTarget(H); quad.material = this._seedMaterial; quad.render(renderer); }
    if (this._needsPostProcessingSync) { this.setViewOffset(w, h); this._needsPostProcessingSync = false; }
    renderer.setRenderTarget(R); quad.material = this._resolveMaterial; quad.render(renderer); renderer.setRenderTarget(null); renderer.copyTextureToTexture(R.texture, H.texture); RendererUtils.restoreRendererState(renderer, state);
  }
  setup(builder) {
    const rp = builder.context.renderPipelineState; if (builder.renderPipeline && !rp.viewOffsetOwner) { rp.viewOffsetOwner = this; this._needsPostProcessingSync = true; OnBeforeRenderPipeline(() => this.setViewOffset(...this.dims())); OnAfterRenderPipeline(() => this.clearViewOffset()); }
    const hist = texture(this._historyRenderTarget.texture), B = this.beautyNode, D = this.depthNode, J = this._jitterOffset;
    const resolve = Fn(() => {
      const p = uv(), S = vec2(B.size()), pin = p.mul(S), base = pin.sub(vec2(.5).add(J)).round().toVar(), top = ivec2(S).sub(1), d0 = pin.sub(base.add(.5).add(J)).toVar();
      const sum = vec4(0).toVar(), lo = float(1e5).toVec3().toVar(), hi = float(-1e5).toVec3().toVar(), m1 = float(0).toVec3().toVar(), m2 = float(0).toVec3().toVar(), near = float(2).toVar(), at = ivec2(base).toVar();
      for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const t = clamp(ivec2(base).add(ivec2(x, y)), ivec2(0), top).toVar(), c = squash(B.load(t).rgb.max(0)).toVar(), e = d0.sub(vec2(x, y)), w = exp(e.dot(e).mul(-1.9)); sum.addAssign(vec4(c.mul(w), w)); lo.assign(min(lo, c)); hi.assign(max(hi, c)); m1.addAssign(c); m2.addAssign(c.mul(c));
        const z = D.load(t).r.toVar(); at.assign(select(z.lessThan(near), t, at)); near.assign(min(near, z));
      }
      const cur = sum.rgb.div(sum.a).toVar(), mean = m1.div(5), sd = m2.div(5).sub(mean.mul(mean)).max(0).sqrt().mul(1.35), a = max(lo, mean.sub(sd)), b = min(hi, mean.add(sd));
      const v = this.velocityNode.load(at).xy.mul(vec2(.5, -.5)).toVar(), q = p.sub(v).toVar(), on = q.greaterThanEqual(0).all().and(q.lessThanEqual(1).all()), old = squash(hist.sample(q).rgb), mv = v.mul(S).length().div(12).saturate();
      const box = mix(clamp(old, a, b), clamp(old, lo, hi), mv.oneMinus().mul(.6)), k = select(on, mix(float(.07), float(.20), mv).mul(exp(d0.dot(d0).mul(-1.6))), float(1));
      return vec4(open(mix(box, cur, k)), 1);
    }), sh = context(builder.getSharedContext()); this._resolveMaterial.contextNode = sh; this._resolveMaterial.colorNode = resolve(); this._seedMaterial.contextNode = sh; this._seedMaterial.colorNode = Fn(() => vec4(B.sample(uv()).rgb, 1))(); return this._textureNode;
  }
}
export const lightTaau = (b, d, v, c) => new LightTAAU(b, d, v, c);
// the scene is drawn small, so ask for sharper versions of its textures (one step up, as Three.js would pick at full size)
export const crispTextures = k => { const T = texture(new Texture()).constructor.prototype, f = T.generateSnippet; T.generateSnippet = function (b, p, u, level, bias, ...r) { const t = this.value; if (!level && !bias && !r.slice(1, 4).some(Boolean) && b.shaderStage === 'fragment' && t.generateMipmaps && !t.isRenderTargetTexture && !t.isDepthTexture && !t.isData3DTexture) bias = k.toFixed(2); return f.call(this, b, p, u, level, bias, ...r); }; };
