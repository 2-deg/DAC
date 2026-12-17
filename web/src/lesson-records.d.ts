declare module 'virtual:dau-lesson-records' {
  const loaders: Record<string, () => Promise<{ default: unknown }>>
  export default loaders
}
