declare module '@remix-run/dom' {
  export namespace Remix {
    export type RemixNode = JSX.Element | string | number | boolean | null | undefined
    export type RemixElement = JSX.Element
  }
}
