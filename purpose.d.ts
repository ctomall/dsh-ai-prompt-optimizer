/**
 * Type-only declaration of the optimizer's auxiliary model request purpose.
 *
 * Runtime code passes the same string in `ctx.llm.stream({ purpose: ... })`;
 * this augmentation lets type-checked consumers classify the call without
 * treating it as an ordinary conversation request.
 */
import '@deepseek-ai/dsh-llm/types'

declare module '@deepseek-ai/dsh-llm/types' {
  interface LlmRequestPurposeMap {
    'prompt-optimizer': true
  }
}
