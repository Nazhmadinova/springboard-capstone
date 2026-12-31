import { Head, Html, Main, NextScript } from 'next/document';

// Sets the page language, which helps screen readers pronounce the text correctly
export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
