// Extend image module types so StaticImageData works as img src string in plain <img> tags
declare module '*.png' {
  const content: import('next/image').StaticImageData;
  export default content;
}
declare module '*.jpg' {
  const content: import('next/image').StaticImageData;
  export default content;
}
declare module '*.jpeg' {
  const content: import('next/image').StaticImageData;
  export default content;
}
declare module '*.webp' {
  const content: import('next/image').StaticImageData;
  export default content;
}
declare module '*.avif' {
  const content: import('next/image').StaticImageData;
  export default content;
}