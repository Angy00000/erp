import '../styles/globals.css';
import Head from 'next/head';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Toasts } from '../components/ui';

export default function App({ Component, pageProps }) {
  // La console a sa propre appli sur l'écran d'accueil : elle s'ouvre sur /console, pas sur l'espace des entreprises
  const console_ = useRouter().pathname.startsWith('/console');
  useEffect(() => {
    if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  return (
    <>
      <Head>
        <title>ERP — Gestion de production</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="manifest" href={console_ ? '/manifest-console.webmanifest' : '/manifest.webmanifest'} key="manifest" />
        <meta name="apple-mobile-web-app-title" content={console_ ? 'Console ERP' : 'ERP'} key="apple-title" />
      </Head>
      <Component {...pageProps} />
      <Toasts />
    </>
  );
}
