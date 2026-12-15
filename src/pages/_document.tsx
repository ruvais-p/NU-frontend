import {Html, Head, Main, NextScript} from 'next/document';

export default function Document() {
  return <Html lang="en-IN">
    <Head>
      <link rel="preload" href="/assets/fonts/inter.ttf" as="font" type="font/ttf" crossOrigin="anonymous"/>
      <link rel="preload" href="/assets/fonts/montserrat-semibold.ttf" as="font" type="font/ttf" crossOrigin="anonymous"/>
      <link rel="stylesheet" href="/assets/global.css"/>
      <link rel="stylesheet" href="/catalogue.css"/>
      <link rel="stylesheet" href="/vehicle.css"/>
    </Head>
    <body><Main/><NextScript/></body>
  </Html>;
}
