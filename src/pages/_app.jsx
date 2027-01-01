import Head from 'next/head';
import Layout from '../components/Layout/Layout.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Head>
        <title>Word Explorer</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Explore English words and build your own vocabulary." />
      </Head>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </AuthProvider>
  );
}
