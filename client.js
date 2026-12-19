window.__ModuleLoader__.load({
  id: '@local/ai-prompt-optimizer',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'aiPromptOptimizer'
    /** Package name doubles as the detail-page config key. */
    const PACKAGE = '@local/ai-prompt-optimizer'
    /** Host row id in cordis.patch.yml; also the settings namespace. */
    const ENTRY_ID = 'prompt-optimizer'
    const ENDPOINT = '/prompt-optimizer/optimize'
    const MAX_PROMPT_CHARS = 8000
    const MIN_PROMPT_CHARS = 200

    /** Shipped defaults; the Host schema owns the same keys. */
    const DEFAULT_SETTINGS = {
      enabled: true,
      maxChars: MAX_PROMPT_CHARS,
      stream: true,
      referenceContext: true,
    }

    /** One shared composer settings snapshot, driven by the Host config form. */
    let settingsSnapshot = { ...DEFAULT_SETTINGS }
    const settingsListeners = new Set()

    /** Replace the snapshot and wake every mounted consumer. */
    function publishSettings(next) {
      settingsSnapshot = { ...DEFAULT_SETTINGS, ...(next ?? {}) }
      for (const listener of settingsListeners) {
        try {
          listener()
        } catch {
          // One broken view must not stop the others.
        }
      }
    }

    /** Subscribe one component to the shared settings snapshot. */
    function useSettings() {
      const [snapshot, setSnapshot] = React.useState(settingsSnapshot)
      React.useEffect(() => {
        const listener = () => setSnapshot(settingsSnapshot)
        settingsListeners.add(listener)
        listener()
        return () => {
          settingsListeners.delete(listener)
        }
      }, [])
      return snapshot
    }

    /** Mirror the Host config form into the shared composer snapshot. */
    function bindSettingsForm(form) {
      const sync = () => {
        const snapshot = form.getSnapshot()
        if (snapshot.status === 'ready' && snapshot.value !== null && typeof snapshot.value === 'object') {
          publishSettings(snapshot.value)
        } else {
          publishSettings(null)
        }
      }
      const off = form.subscribe(sync)
      sync()
      return () => {
        off()
        publishSettings(null)
      }
    }

    /** Subscribe one settings page to its Host config form. */
    function useConfigForm(form) {
      const [snapshot, setSnapshot] = React.useState(() => form.getSnapshot())
      React.useEffect(() => {
        setSnapshot(form.getSnapshot())
        return form.subscribe(() => setSnapshot(form.getSnapshot()))
      }, [form])
      return snapshot
    }

    const CSS = `
.apo-trigger{display:inline-flex;align-items:center;gap:5px;height:28px;max-width:100%;padding:0 9px;border:1px solid transparent;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer;transition:background .12s ease,color .12s ease,border-color .12s ease}
.apo-trigger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent);color:var(--dsw-alias-label-primary)}
.apo-trigger[aria-expanded="true"]{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent);color:var(--dsw-alias-brand-primary)}
.apo-trigger:disabled{opacity:.45;cursor:default}
.apo-trigger:focus-visible,.apo-icon:focus-visible,.apo-btn:focus-visible,.apo-switch:focus-visible,.apo-copy:focus-visible,.apo-set-number:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.apo-trigger svg{display:block;flex:none}

.apo-dock{box-sizing:border-box;margin:0 auto;width:calc(100% - var(--dsh-composer-side-clearance,16px) - var(--dsh-composer-side-clearance,16px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px));max-width:calc(var(--dsh-composer-card-max-width,712px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px));display:flex;justify-content:center;padding:0 0 6px}
.apo-panel{position:relative;box-sizing:border-box;width:100%;max-width:var(--dsh-composer-card-max-width,680px);display:flex;flex-direction:column;overflow:hidden;border:1px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 18%,transparent);border-radius:var(--dsw-radius-lg,14px);background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent,0 10px 30px -12px rgba(0,0,0,.4));animation:apo-in .16s ease-out}
@keyframes apo-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.apo-panel{animation:none}}

.apo-progress{position:absolute;top:0;left:0;right:0;height:2px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);z-index:1}
.apo-progress:after{content:"";position:absolute;top:0;bottom:0;width:38%;background:linear-gradient(90deg,transparent,var(--dsw-alias-brand-primary),transparent);animation:apo-progress 1.15s ease-in-out infinite}
@keyframes apo-progress{from{transform:translateX(-70%)}to{transform:translateX(330%)}}

.apo-head{display:flex;align-items:flex-start;gap:9px;padding:12px 12px 8px}
.apo-badge{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-top:1px;border-radius:var(--dsw-radius-sm,8px);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);color:var(--dsw-alias-brand-primary)}
.apo-headtext{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
.apo-title{font-size:13px;font-weight:600;line-height:18px;letter-spacing:.01em}
.apo-subtitle{font-size:11.5px;line-height:16px;color:var(--dsw-alias-label-secondary);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.apo-icon{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background .12s ease,color .12s ease}
.apo-icon:hover{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent);color:var(--dsw-alias-label-primary)}


.apo-body{display:flex;flex-direction:column;gap:8px;padding:10px 12px 12px}
.apo-result{display:flex;flex-direction:column;overflow:hidden;border:1px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-layer-1)}
.apo-result-head{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 11px;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent)}
.apo-result-label{font-size:11px;font-weight:600;letter-spacing:.05em;color:var(--dsw-alias-label-secondary)}
.apo-result-count{margin-left:auto;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);opacity:.75;font-variant-numeric:tabular-nums}
.apo-copy{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 7px;border:0;border-radius:var(--dsw-radius-xs,4px);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:1;cursor:pointer;transition:background .12s ease,color .12s ease}
.apo-copy:hover{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent);color:var(--dsw-alias-label-primary)}
.apo-copy svg{display:block;flex:none}

.apo-output{margin:0;box-sizing:border-box;min-height:84px;max-height:260px;overflow:auto;padding:10px 12px;border:0;background:transparent;font-family:inherit;font-size:13px;line-height:1.65;white-space:pre-wrap;word-break:break-word;scrollbar-width:thin}
.apo-output[aria-busy="true"]{border:0}
.apo-caret{display:inline-block;width:2px;height:.95em;margin-left:2px;vertical-align:-2px;background:currentColor;opacity:.6;animation:apo-blink 1s steps(2,start) infinite}
@keyframes apo-blink{50%{opacity:0}}

.apo-skeleton{display:flex;flex-direction:column;gap:8px;min-height:84px;box-sizing:border-box;padding:12px}
.apo-skel-line{height:8px;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--dsw-alias-label-secondary) 10%,transparent) 20%,color-mix(in srgb,var(--dsw-alias-label-secondary) 22%,transparent) 40%,color-mix(in srgb,var(--dsw-alias-label-secondary) 10%,transparent) 60%);background-size:400% 100%;animation:apo-shimmer 1.5s ease-in-out infinite}
.apo-skel-line:nth-child(2){width:88%}
.apo-skel-line:nth-child(3){width:64%}
@keyframes apo-shimmer{0%{background-position:100% 0}100%{background-position:0 0}}

.apo-running{display:inline-flex;align-items:center;gap:7px;margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.apo-spinner{flex:none;width:11px;height:11px;border-radius:999px;border:1.5px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent);border-top-color:var(--dsw-alias-brand-primary);animation:apo-spin .8s linear infinite}
@keyframes apo-spin{to{transform:rotate(360deg)}}
.apo-error{margin:0;padding:7px 10px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,transparent);border-radius:var(--dsw-radius-sm,8px);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent);font-size:12px;line-height:17px;color:var(--dsw-alias-state-error-primary)}
.apo-hint{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.apo-notice{margin:0;padding:7px 10px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 30%,transparent);border-radius:var(--dsw-radius-sm,8px);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent);font-size:11.5px;line-height:17px;color:var(--dsw-alias-state-warn-primary)}

.apo-foot{display:flex;align-items:center;gap:8px;padding:8px 12px;border-top:1px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent)}
.apo-meta{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.apo-dotsep{margin:0 5px;opacity:.45}
.apo-actions{display:flex;flex:none;gap:6px}
.apo-btn{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 10px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 28%,transparent);border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px;cursor:pointer;transition:background .12s ease,border-color .12s ease}
.apo-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent)}
.apo-btn:disabled{opacity:.45;cursor:default}
.apo-btn-primary{border-color:transparent;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-overlay);font-weight:500}
.apo-btn-primary:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 84%,var(--dsw-alias-bg-overlay))}
@media (max-width:520px){.apo-panel{border-radius:var(--dsw-radius-md,12px)}.apo-subtitle{display:none}.apo-foot{flex-wrap:wrap}.apo-meta{flex-basis:100%}}
.apo-set{display:flex;flex-direction:column;gap:2px;font-size:13px}
.apo-set-summary{margin:0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.apo-set-row{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:13px 0;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 12%,transparent)}
.apo-set-row:first-child{padding-top:2px}
.apo-set-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.apo-set-label{font-size:13px;font-weight:500;line-height:18px;color:var(--dsw-alias-label-primary);cursor:pointer}
.apo-set-desc{font-size:12px;line-height:17px;color:var(--dsw-alias-label-secondary)}
.apo-set-control{flex:none;display:flex;align-items:center}
.apo-switch{box-sizing:border-box;position:relative;flex:0 0 auto;width:36px;height:20px;padding:2px;border:0;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-secondary) 28%,transparent);cursor:pointer;transition:background .12s ease}
.apo-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
.apo-switch:disabled{cursor:default;opacity:.5}
.apo-switch-knob{display:block;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-label-secondary);transition:transform .12s ease}
.apo-switch[aria-checked="true"] .apo-switch-knob{transform:translateX(16px);background:var(--dsw-alias-bg-overlay)}
.apo-set-number{height:28px;padding:0 8px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 28%,transparent);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px}
.apo-set-number{width:110px;text-align:right}
.apo-set-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:14px}
.apo-set-status{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.apo-set-actions{display:flex;flex:none;gap:8px}
@media (prefers-reduced-motion:reduce){.apo-spinner,.apo-skel-line,.apo-caret,.apo-switch,.apo-switch-knob{animation:none;transition:none}}
`

    /** Sparkle mark reused by the composer control and the panel header. */
    function SparkleIcon() {
      return h(
        'svg',
        { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': true, focusable: 'false' },
        h('path', {
          fill: 'currentColor',
          d: 'M6.6 1.4 7.7 4.5 10.8 5.6 7.7 6.7 6.6 9.8 5.5 6.7 2.4 5.6 5.5 4.5z',
        }),
        h('path', {
          fill: 'currentColor',
          opacity: 0.7,
          d: 'm11.6 9.1 .7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z',
        }),
      )
    }

    /** Two overlapping sheets: the copy affordance inside the result header. */
    function CopyIcon() {
      return h(
        'svg',
        { viewBox: '0 0 16 16', width: 11, height: 11, 'aria-hidden': true, focusable: 'false' },
        h('rect', { x: 5.5, y: 1.5, width: 9, height: 9, rx: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 }),
        h('path', { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', d: 'M10.5 10.5v2a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h2' }),
      )
    }

    /** Plain close glyph; the host primitives are not importable from a plugin. */
    function CloseIcon() {
      return h(
        'svg',
        { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': true, focusable: 'false' },
        h('path', {
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          d: 'M4 4l8 8M12 4l-8 8',
        }),
      )
    }

    /**
     * Remove the wrapper a model sometimes adds around an answer: one
     * surrounding code fence and matching outer quotes. The composer inserts
     * the cleaned text verbatim.
     */
    function cleanOutput(text) {
      let out = typeof text === 'string' ? text.trim() : ''
      if (out.length === 0) return out
      const fenced = out.match(/^```[^\n\r]*\r?\n([\s\S]*?)\r?\n```$/)
      if (fenced !== null) out = fenced[1].trim()
      const pairs = [
        ['"', '"'],
        ["'", "'"],
        ['“', '”'],
        ['「', '」'],
      ]
      for (const [open, close] of pairs) {
        if (out.length >= open.length + close.length && out.startsWith(open) && out.endsWith(close)) {
          const inner = out.slice(open.length, out.length - close.length).trim()
          if (inner.length > 0) out = inner
          break
        }
      }
      return out
    }

    /**
     * Per-Session optimizer state shared by the composer control and the panel.
     *
     * The two live in different slots, so the state must survive the panel
     * unmounting when it is closed; it also carries the abort controller of the
     * one in-flight rewrite. The controller is released shortly after its last
     * view unmounts, so a transient remount (for example a theme switch) keeps
     * its state while long-lived pages still drop closed Sessions.
     */
    function createOptimizer(sessionId, onDispose) {
      let state = {
        open: false,
        status: 'idle',
        output: '',
        error: null,
        source: '',
        sourceLength: 0,
        truncated: false,
        contextMessages: 0,
        runId: 0,
      }
      const listeners = new Set()
      let abort = null
      let releaseTimer = null

      const get = () => state
      const subscribe = (listener) => {
        if (releaseTimer !== null) {
          clearTimeout(releaseTimer)
          releaseTimer = null
        }
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
          if (listeners.size !== 0 || releaseTimer !== null) return
          releaseTimer = setTimeout(() => {
            releaseTimer = null
            if (listeners.size !== 0) return
            cancel()
            onDispose?.()
          }, 1500)
        }
      }
      const publish = (patch) => {
        state = Object.assign({}, state, patch)
        for (const listener of listeners) {
          try {
            listener()
          } catch {
            // One broken view must not stop the others.
          }
        }
      }
      const cancel = () => {
        const current = abort
        abort = null
        if (current !== null) current.abort()
      }

      const finish = (truncated) => {
        const text = cleanOutput(state.output)
        publish(text.length > 0
          ? { status: 'done', truncated: truncated === true }
          : { status: 'error', error: { code: 'empty', detail: '' } })
      }

      /** Consume the NDJSON stream, ignoring events from a superseded run. */
      async function stream(prompt, controller, runId) {
        const current = () => state.runId === runId
        try {
          const response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ prompt, sessionId }),
            signal: controller.signal,
          })
          if (!response.ok) {
            let code = 'http'
            let detail = `HTTP ${response.status}`
            try {
              const payload = await response.json()
              const error = payload !== null && typeof payload === 'object' ? payload.error : undefined
              if (error !== undefined && error !== null) {
                if (typeof error.code === 'string') code = error.code
                if (typeof error.message === 'string') detail = error.message
              }
            } catch {
              // A non-JSON failure body keeps the status-only detail.
            }
            if (current()) publish({ status: 'error', error: { code, detail } })
            return
          }
          if (response.body === null) {
            if (current()) publish({ status: 'error', error: { code: 'network', detail: 'empty response body' } })
            return
          }

          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ''
          let settled = false

          while (!settled) {
            const step = await reader.read()
            if (step.done) break
            buffer += decoder.decode(step.value, { stream: true })
            let boundary = buffer.indexOf('\n')
            while (boundary >= 0) {
              const line = buffer.slice(0, boundary).trim()
              buffer = buffer.slice(boundary + 1)
              boundary = buffer.indexOf('\n')
              if (line.length === 0) continue
              let event
              try {
                event = JSON.parse(line)
              } catch {
                continue
              }
              if (!current()) {
                settled = true
                break
              }
              if (event.type === 'meta') {
                const count = Number.isFinite(event.contextMessages) ? event.contextMessages : 0
                publish({ contextMessages: count })
              } else if (event.type === 'delta' && typeof event.text === 'string' && event.text.length > 0) {
                publish({ output: state.output + event.text })
              } else if (event.type === 'error') {
                settled = true
                publish({
                  status: 'error',
                  error: {
                    code: typeof event.code === 'string' ? event.code : 'model-error',
                    detail: typeof event.message === 'string' ? event.message : '',
                  },
                })
              } else if (event.type === 'done') {
                settled = true
                finish(event.truncated === true)
              }
            }
          }
          if (!settled && current()) finish()
        } catch (error) {
          if (controller.signal.aborted) return
          if (current()) {
            publish({
              status: 'error',
              error: { code: 'network', detail: error instanceof Error ? error.message : '' },
            })
          }
        } finally {
          if (abort === controller) abort = null
        }
      }

      const start = (prompt) => {
        const text = typeof prompt === 'string' ? prompt : ''
        if (text.trim().length === 0) return false
        if (text.length > settingsSnapshot.maxChars) {
          publish({
            open: true,
            status: 'error',
            output: '',
            error: { code: 'prompt-too-long', detail: '' },
            source: text,
            sourceLength: text.length,
          })
          return false
        }
        cancel()
        const controller = new AbortController()
        abort = controller
        const runId = state.runId + 1
        publish({
          open: true,
          status: 'running',
          output: '',
          error: null,
          truncated: false,
          contextMessages: 0,
          source: text,
          sourceLength: text.length,
          runId,
        })
        void stream(text, controller, runId)
        return true
      }

      return {
        get,
        subscribe,
        start,
        cancel() {
          cancel()
          publish(state.output.trim().length > 0 ? { status: 'done' } : { status: 'idle' })
        },
        close() {
          cancel()
          publish({ open: false, status: 'idle', error: null })
        },
        applyTo(actions) {
          const text = cleanOutput(state.output)
          if (text.length === 0 || actions === null || actions === undefined || typeof actions.setDraft !== 'function') return false
          try {
            actions.setDraft(text)
          } catch {
            return false
          }
          publish({ open: false, status: 'idle', error: null })
          return true
        },
      }
    }

    const controllers = new Map()

    /** Reuse one controller per Session so both slot entries see the same run. */
    function controllerFor(sessionId) {
      let controller = controllers.get(sessionId)
      if (controller === undefined) {
        controller = createOptimizer(sessionId, () => {
          if (controllers.get(sessionId) === controller) controllers.delete(sessionId)
        })
        controllers.set(sessionId, controller)
      }
      return controller
    }

    /** Subscribe one component to its controller snapshot. */
    function useOptimizer(optimizer) {
      const [snapshot, setSnapshot] = React.useState(() => optimizer.get())
      React.useEffect(() => {
        setSnapshot(optimizer.get())
        return optimizer.subscribe(() => setSnapshot(optimizer.get()))
      }, [optimizer])
      return snapshot
    }

    /** Localized failure text for one controller error record. */
    function errorText(t, error, maxChars) {
      const keys = {
        'prompt-too-long': 'error.tooLong',
        'empty-prompt': 'error.emptyDraft',
        'no-model': 'error.noModel',
        'model-error': 'error.model',
        'max-tokens': 'error.truncated',
        'payload-too-large': 'error.tooLong',
        network: 'error.network',
        empty: 'error.empty',
      }
      const key = keys[error.code] !== undefined ? keys[error.code] : 'error.generic'
      if (key === 'error.tooLong') return t(key, { n: maxChars })
      const base = t(key)
      return error.detail.length > 0 && key !== 'error.noModel' ? `${base} (${error.detail})` : base
    }

    /**
     * Composer-toolbar control: starts a rewrite of the current draft and
     * toggles the panel that shows it.
     */
    function OptimizerTrigger({ optimizer, useInput, t }) {
      const draft = useInput((snapshot) => snapshot.draft)
      const state = useOptimizer(optimizer)
      const settings = useSettings()
      if (!settings.enabled) return null
      const draftText = typeof draft === 'string' ? draft : ''
      const disabled = draftText.trim().length === 0
      return h(
        'button',
        {
          type: 'button',
          className: 'apo-trigger',
          disabled,
          'aria-expanded': state.open,
          'aria-label': t('trigger.title'),
          'data-prompt-optimizer-trigger': true,
          title: disabled ? t('trigger.disabled') : t('trigger.title'),
          onClick: () => {
            if (state.open) optimizer.close()
            else optimizer.start(draftText)
          },
        },
        h(SparkleIcon),
        h('span', null, t('trigger.label')),
      )
    }

    /**
     * Panel docked above the composer. It shows the streaming rewrite and can
     * copy the result or put it back into the composer.
     */
    function OptimizerPanel({ optimizer, inputActions, t }) {
      const state = useOptimizer(optimizer)
      const settings = useSettings()
      const [copied, setCopied] = React.useState(false)
      const panelRef = React.useRef(null)
      const titleId = React.useId()

      React.useEffect(() => {
        if (!state.open) return undefined
        const node = panelRef.current
        if (node !== null) {
          try {
            node.focus({ preventScroll: true })
          } catch {
            // Focus is a nicety; the panel works without it.
          }
        }
        return undefined
      }, [state.open])

      React.useEffect(() => {
        if (!copied) return undefined
        const timer = setTimeout(() => setCopied(false), 1600)
        return () => clearTimeout(timer)
      }, [copied])

      if (!state.open) return null

      const displayOutput = state.status === 'done' ? cleanOutput(state.output) : state.output
      const outputChars = displayOutput.trim().length

      const copy = async () => {
        try {
          await navigator.clipboard.writeText(displayOutput)
          setCopied(true)
        } catch {
          setCopied(false)
        }
      }

      const actions = []
      if (state.status === 'running') {
        actions.push(h('button', {
          key: 'cancel',
          type: 'button',
          className: 'apo-btn',
          onClick: () => optimizer.cancel(),
        }, t('action.cancel')))
      } else {
        actions.push(h('button', {
          key: 'again',
          type: 'button',
          className: 'apo-btn',
          onClick: () => optimizer.start(state.source),
        }, state.error === null ? t('action.run') : t('action.retry')))
        if (outputChars > 0) {
          actions.push(h('button', {
            key: 'apply',
            type: 'button',
            className: 'apo-btn apo-btn-primary',
            onClick: () => optimizer.applyTo(inputActions),
          }, t('action.apply')))
        }
      }

      const resultHead = h(
        'div',
        { className: 'apo-result-head' },
        h('span', { className: 'apo-result-label' }, t('result.label')),
        outputChars > 0
          ? h('span', { className: 'apo-result-count' }, t('result.count', { n: outputChars }))
          : null,
        outputChars > 0
          ? h(
              'button',
              {
                type: 'button',
                className: 'apo-copy',
                title: t('action.copy'),
                'aria-label': t('action.copy'),
                onClick: copy,
              },
              h(CopyIcon),
              h('span', null, copied ? t('action.copied') : t('action.copy')),
            )
          : null,
      )

      const resultBody = displayOutput.length > 0
        ? h(
            'pre',
            { className: 'apo-output', 'aria-live': 'polite', 'aria-busy': state.status === 'running' },
            displayOutput,
            state.status === 'running' ? h('span', { className: 'apo-caret', 'aria-hidden': true }) : null,
          )
        : h(
            'div',
            { className: 'apo-skeleton', 'aria-hidden': true },
            h('span', { className: 'apo-skel-line' }),
            h('span', { className: 'apo-skel-line' }),
            h('span', { className: 'apo-skel-line' }),
          )

      return h(
        'div',
        { className: 'apo-dock', 'data-prompt-optimizer': 'panel' },
        h(
          'div',
          {
            className: 'apo-panel',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': titleId,
            tabIndex: -1,
            ref: panelRef,
            onKeyDown: (event) => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                optimizer.close()
                return
              }
              if (event.key !== 'Tab') return
              const node = panelRef.current
              if (node === null) return
              const focusable = node.querySelectorAll(
                'button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
              )
              if (focusable.length === 0) return
              const first = focusable[0]
              const last = focusable[focusable.length - 1]
              if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) {
                event.preventDefault()
                last.focus()
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
              }
            },
          },
          state.status === 'running' ? h('div', { className: 'apo-progress', 'aria-hidden': true }) : null,
          h(
            'div',
            { className: 'apo-head' },
            h('span', { className: 'apo-badge' }, h(SparkleIcon)),
            h(
              'div',
              { className: 'apo-headtext' },
              h('span', { className: 'apo-title', id: titleId }, t('panel.title')),
              h('span', { className: 'apo-subtitle' }, t('panel.subtitle')),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'apo-icon',
                'aria-label': t('panel.close'),
                title: t('panel.close'),
                onClick: () => optimizer.close(),
              },
              h(CloseIcon),
            ),
          ),
          h(
            'div',
            { className: 'apo-body' },
            state.status === 'running'
              ? h(
                  'p',
                  { className: 'apo-running', 'aria-live': 'polite' },
                  h('span', { className: 'apo-spinner', 'aria-hidden': true }),
                  t('status.running'),
                )
              : null,
            displayOutput.length > 0 || state.status === 'running'
              ? h('div', { className: 'apo-result' }, resultHead, resultBody)
              : null,
            state.truncated === true && state.status === 'done'
              ? h('p', { className: 'apo-notice' }, t('status.truncated'))
              : null,
            state.error !== null
              ? h('p', { className: 'apo-error', role: 'alert' }, errorText(t, state.error, settings.maxChars))
              : null,
            state.status === 'idle' ? h('p', { className: 'apo-hint' }, t('status.idle')) : null,
          ),
          h(
            'div',
            { className: 'apo-foot' },
            h(
              'span',
              { className: 'apo-meta' },
              t('note.source', { n: state.sourceLength }),
              h('span', { className: 'apo-dotsep', 'aria-hidden': true }, '·'),
              t('note.adaptive'),
              state.contextMessages > 0
                ? h('span', { className: 'apo-dotsep', 'aria-hidden': true }, '·')
                : null,
              state.contextMessages > 0 ? t('note.context', { n: state.contextMessages }) : null,
            ),
            h('div', { className: 'apo-actions' }, actions),
          ),
        ),
      )
    }

    /** Role=switch control matching the host's accessible switch semantics. */
    function Switch({ id, checked, disabled, label, onChange }) {
      return h(
        'button',
        {
          id,
          type: 'button',
          role: 'switch',
          'aria-checked': checked === true,
          'aria-label': label,
          className: 'apo-switch',
          disabled: disabled === true,
          onClick: () => onChange(!checked),
        },
        h('span', { className: 'apo-switch-knob', 'aria-hidden': true }),
      )
    }

    /** One label + control row used by the settings page. */
    function SettingRow({ id, label, description, control }) {
      return h(
        'div',
        { className: 'apo-set-row' },
        h(
          'div',
          { className: 'apo-set-text' },
          h('label', { className: 'apo-set-label', htmlFor: id }, label),
          description ? h('span', { className: 'apo-set-desc' }, description) : null,
        ),
        h('div', { className: 'apo-set-control' }, control),
      )
    }

    /**
     * Plugin detail page: the switches the composer halves read. The Host
     * schema owns validation and persistence; this form writes through the
     * shared settings config form.
     */
    function OptimizerSettings({ view, t, form }) {
      const snapshot = useConfigForm(form)
      const settings = React.useMemo(
        () => ({ ...DEFAULT_SETTINGS, ...(snapshot.value !== null && typeof snapshot.value === 'object' ? snapshot.value : {}) }),
        [snapshot],
      )
      const [status, setStatus] = React.useState('idle')
      const [error, setError] = React.useState('')
      const [maxText, setMaxText] = React.useState(String(settings.maxChars))

      React.useEffect(() => {
        setMaxText(String(settings.maxChars))
      }, [settings.maxChars])

      if (view === 'summary') {
        return h('p', { className: 'apo-set-summary' }, t('settings.summary'))
      }

      const writable = snapshot.status === 'ready' && snapshot.writable === true
      const write = async (field, value) => {
        setStatus('saving')
        setError('')
        try {
          const accepted = await form.set(field, value)
          setStatus(accepted ? 'saved' : 'failed')
        } catch (failure) {
          setStatus('failed')
          setError(failure instanceof Error ? failure.message : '')
        }
      }
      const restore = async () => {
        setStatus('saving')
        setError('')
        try {
          for (const field of Object.keys(DEFAULT_SETTINGS)) await form.unset(field)
          setStatus('saved')
        } catch (failure) {
          setStatus('failed')
          setError(failure instanceof Error ? failure.message : '')
        }
      }
      const commitMax = () => {
        const numeric = Number(maxText)
        if (!Number.isFinite(numeric)) {
          setMaxText(String(settings.maxChars))
          return
        }
        const clamped = Math.min(MAX_PROMPT_CHARS, Math.max(MIN_PROMPT_CHARS, Math.round(numeric)))
        setMaxText(String(clamped))
        if (clamped !== settings.maxChars) void write('maxChars', clamped)
      }

      const statusText = snapshot.status === 'loading'
        ? t('settings.loading')
        : !writable
          ? (snapshot.status === 'unavailable' ? t('settings.unavailable') : t('settings.readOnly'))
          : status === 'saving'
            ? t('settings.saving')
            : status === 'saved'
              ? t('settings.saved')
              : status === 'failed'
                ? t('settings.failed')
                : t('settings.synced')

      return h(
        'section',
        { className: 'apo-set', 'aria-label': t('settings.title') },
        h(
          SettingRow,
          {
            id: 'apo-set-enabled',
            label: t('settings.enabled'),
            description: t('settings.enabled.desc'),
            control: h(Switch, {
              id: 'apo-set-enabled',
              label: t('settings.enabled'),
              checked: settings.enabled === true,
              disabled: !writable,
              onChange: (next) => void write('enabled', next),
            }),
          },
        ),
        h(
          SettingRow,
          {
            id: 'apo-set-context',
            label: t('settings.referenceContext'),
            description: t('settings.referenceContext.desc'),
            control: h(Switch, {
              id: 'apo-set-context',
              label: t('settings.referenceContext'),
              checked: settings.referenceContext === true,
              disabled: !writable,
              onChange: (next) => void write('referenceContext', next),
            }),
          },
        ),
        h(
          SettingRow,
          {
            id: 'apo-set-max',
            label: t('settings.maxChars'),
            description: t('settings.maxChars.desc'),
            control: h('input', {
              id: 'apo-set-max',
              className: 'apo-set-number',
              type: 'number',
              min: MIN_PROMPT_CHARS,
              max: MAX_PROMPT_CHARS,
              step: 100,
              value: maxText,
              disabled: !writable,
              onChange: (event) => setMaxText(event.target.value),
              onBlur: commitMax,
              onKeyDown: (event) => {
                if (event.key === 'Enter') commitMax()
              },
            }),
          },
        ),
        h(
          SettingRow,
          {
            id: 'apo-set-stream',
            label: t('settings.stream'),
            description: t('settings.stream.desc'),
            control: h(Switch, {
              id: 'apo-set-stream',
              label: t('settings.stream'),
              checked: settings.stream === true,
              disabled: !writable,
              onChange: (next) => void write('stream', next),
            }),
          },
        ),
        h(
          'div',
          { className: 'apo-set-foot' },
          h(
            'span',
            { className: 'apo-set-status', role: 'status', 'aria-live': 'polite' },
            error === '' ? statusText : `${statusText} (${error})`,
          ),
          h(
            'div',
            { className: 'apo-set-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'apo-btn',
                onClick: () => void restore(),
                disabled: !writable || status === 'saving',
              },
              t('settings.restore'),
            ),
          ),
        ),
      )
    }

    const en = {
      'trigger.label': 'Optimize',
      'trigger.title': 'Optimize this prompt with AI',
      'trigger.disabled': 'Write a prompt in the composer first',
      'panel.title': 'AI prompt optimizer',
      'panel.subtitle': 'Understands the draft and conversation context, then rewrites it into the prompt it needs.',
      'panel.close': 'Close',
      'result.label': 'Result',
      'result.count': '{n} chars',
      'status.running': 'Optimizing…',
      'status.idle': 'Nothing to optimize yet.',
      'status.truncated': 'The reply hit the output limit and may be incomplete. Try again or shorten the draft.',
      'note.source': 'From a {n}-character draft',
      'note.adaptive': 'Content-shaped',
      'note.context': 'using {n} earlier messages',
      'action.cancel': 'Cancel',
      'action.copy': 'Copy',
      'action.copied': 'Copied',
      'action.apply': 'Use in composer',
      'action.run': 'Optimize again',
      'action.retry': 'Retry',
      'error.generic': 'Optimization failed.',
      'error.http': 'The optimizer rejected the request.',
      'error.noModel': 'No model is configured for this profile.',
      'error.model': 'The model call failed.',
      'error.network': 'Could not reach the optimizer service.',
      'error.empty': 'The model returned no text.',
      'error.truncated': 'The model hit the output limit before producing text.',
      'error.tooLong': 'The draft exceeds the {n}-character limit.',
      'error.emptyDraft': 'The composer is empty.',
      'settings.title': 'Prompt optimizer settings',
      'settings.summary': 'Composer trigger, conversation context, draft length limit, and streaming.',
      'settings.enabled': 'Show the Optimize button',
      'settings.enabled.desc': 'When off, the composer trigger is hidden.',
      'settings.referenceContext': 'Use conversation context',
      'settings.referenceContext.desc': 'Include recent user/assistant turns so references like “this” or “continue” are understood.',
      'settings.maxChars': 'Draft length limit',
      'settings.maxChars.desc': 'Longer drafts are rejected. Range 200-8000.',
      'settings.stream': 'Stream the result',
      'settings.stream.desc': 'On: text appears while it is generated. Off: one block at the end.',
      'settings.restore': 'Restore defaults',
      'settings.status': 'Status',
      'settings.loading': 'Loading…',
      'settings.saving': 'Saving…',
      'settings.saved': 'Saved',
      'settings.synced': 'Up to date',
      'settings.failed': 'Save failed',
      'settings.unavailable': 'Settings are not available in this deployment.',
      'settings.readOnly': 'This deployment stores settings read-only.',
    }

    const zh = {
      'trigger.label': '优化',
      'trigger.title': '用 AI 优化这段提示词',
      'trigger.disabled': '请先在输入框写下提示词',
      'panel.title': 'AI 提示词优化',
      'panel.subtitle': '理解草稿与对话上下文后改写为它需要的提示词，不套固定模板。',
      'panel.close': '关闭',
      'result.label': '优化结果',
      'result.count': '{n} 字',
      'status.running': '正在优化…',
      'status.idle': '还没有可以优化的内容。',
      'status.truncated': '已达到模型输出上限，结果可能不完整。可重试或缩短草稿。',
      'note.source': '基于 {n} 字草稿',
      'note.adaptive': '按内容自适应',
      'note.context': '参考 {n} 条上文',
      'action.cancel': '取消',
      'action.copy': '复制',
      'action.copied': '已复制',
      'action.apply': '替换输入框',
      'action.run': '重新优化',
      'action.retry': '重试',
      'error.generic': '优化失败。',
      'error.http': '优化请求被拒绝。',
      'error.noModel': '当前配置中没有可用的模型。',
      'error.model': '模型调用失败。',
      'error.network': '无法连接优化服务。',
      'error.empty': '模型没有返回内容。',
      'error.truncated': '模型输出达到上限，未能产出内容。',
      'error.tooLong': '草稿超过 {n} 字上限，请先精简。',
      'error.emptyDraft': '输入框为空。',
      'settings.title': '提示词优化设置',
      'settings.summary': '输入框旁的优化按钮、对话上下文、草稿长度与流式显示。',
      'settings.enabled': '显示「优化」按钮',
      'settings.enabled.desc': '关闭后输入框旁不再出现按钮。',
      'settings.referenceContext': '参考对话上下文',
      'settings.referenceContext.desc': '改写时参考最近的用户/助手对话，让“这个”“继续”之类的指代能被理解。',
      'settings.maxChars': '草稿长度上限',
      'settings.maxChars.desc': '超过该长度的草稿会被拒绝，范围 200–8000。',
      'settings.stream': '流式显示结果',
      'settings.stream.desc': '开启时边生成边显示；关闭后等模型写完再一次性出现。',
      'settings.restore': '恢复默认',
      'settings.status': '状态',
      'settings.loading': '加载中…',
      'settings.saving': '保存中…',
      'settings.saved': '已保存',
      'settings.synced': '已同步',
      'settings.failed': '保存失败',
      'settings.unavailable': '当前部署未提供设置服务。',
      'settings.readOnly': '当前部署的设置只读。',
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const tag = document.createElement('style')
          tag.dataset.plugin = PACKAGE
          tag.dataset.pluginCss = `${PACKAGE}/client.css`
          tag.textContent = CSS
          document.head.appendChild(tag)
          return () => {
            tag.remove()
          }
        }, 'ai-prompt-optimizer: styles')

        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ai-prompt-optimizer: dictionaries')

        const bound = ctx.locale.bind(NS)
        const withT = (props) => h(OptimizerPanel, {
          ...props,
          t: typeof props.t === 'function' ? props.t : bound,
        })

        ctx.slots.inject('conversation.input.left', () =>
          ctx.slots.register(
            {
              name: 'conversation.input.left',
              id: 'prompt-optimizer-trigger',
              order: 5,
              locale: NS,
              inject: (sessionId) => ({ optimizer: controllerFor(sessionId) }),
            },
            OptimizerTrigger,
          ),
        )

        // The panel sits above the composer in the full-width dock slot, the
        // same place the host places other full-width dock cards.
        ctx.slots.inject('conversation.input.dock', () =>
          ctx.slots.register(
            {
              name: 'conversation.input.dock',
              id: 'prompt-optimizer-panel',
              order: 5,
              locale: NS,
              inject: (sessionId) => ({ optimizer: controllerFor(sessionId) }),
            },
            (props) => withT(props),
          ),
        )

        // Settings are optional: without the settings service, the composer
        // still works with the shipped defaults.
        ctx.inject(['configForms'], (scope) => {
          scope.effect(() => {
            const form = scope.configForms.get(ENTRY_ID)
            const off = bindSettingsForm(form)
            const stopServing = scope.configForms.whileServed([ENTRY_ID], () =>
              scope.slots.inject('plugins.bundle.config', () =>
                scope.slots.register(
                  {
                    name: 'plugins.bundle.config',
                    key: PACKAGE,
                    locale: NS,
                  },
                  (props) => h(OptimizerSettings, {
                    view: props.view,
                    t: typeof props.t === 'function' ? props.t : bound,
                    form,
                  }),
                )))
            return () => {
              stopServing()
              off()
            }
          }, 'ai-prompt-optimizer: settings')
        })
      },
    }
  },
})
