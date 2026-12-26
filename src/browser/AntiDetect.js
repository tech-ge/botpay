// src/browser/AntiDetect.js
async function init(ctx, prof, fp) {
    await ctx.addInitScript((o) => {
        const def = (obj, k, v) => Object.defineProperty(obj, k, { get: () => v, configurable: true });

        // Existing patches...
        def(navigator, 'webdriver', false);
        def(navigator, 'language', o.locale);
        def(navigator, 'platform', o.platform || 'Win32');

        // NEW: AudioContext Patch
        const origAudioCtx = window.AudioContext || window.webkitAudioContext;
        if (origAudioCtx) {
            window.AudioContext = class extends origAudioCtx {
                createGainNode() {
                    const node = super.createGainNode();
                    // Randomize gain slightly to avoid fingerprinting
                    node.gain.setValueAtTime(Math.random() * 0.1 + 0.9, this.currentTime);
                    return node;
                }
            };
            window.webkitAudioContext = window.AudioContext;
        }

        // NEW: Font Spoofing (Randomized per session)
        const fonts = [
            'Arial', 'Helvetica', 'Times New Roman', 'Courier New',
            'Georgia', 'Verdana', 'Impact', 'Comic Sans MS'
        ];
        // Shuffle fonts randomly
        const shuffledFonts = fonts.sort(() => Math.random() - 0.5);
        
        def(navigator, 'plugins', {
            length: 3, // Fake plugin count
            item: (index) => ({ name: shuffledFonts[index % shuffledFonts.length] }),
            namedItem: (name) => ({ name })
        });

        // WebGL Patch (Existing)
        if (o.webgl) {
            const patch = (Ctor) => {
                try {
                    const g = Ctor.prototype.getParameter;
                    Ctor.prototype.getParameter = function (p) {
                        if (p === 0x9245) return o.webgl;
                        if (p === 0x9244) return 1024;
                        return g.call(this, p);
                    };
                } catch {}
            };
            patch(WebGLRenderingContext);
            if (typeof WebGL2RenderingContext !== 'undefined') patch(WebGL2RenderingContext);
        }

    }, {
        locale: prof.locale, platform: fp.platform, webgl: fp.webgl
    });
}

module.exports = { init };